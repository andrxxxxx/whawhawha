const cron = require('node-cron');
const Schedule = require('../models/Schedule');
const Log = require('../models/Log');
const Setting = require('../models/Setting');
const axios = require('axios');

class JobProcessor {
  constructor(clients) {
    this.clients = clients;
    this.isRunning = false;
    this.jobQueue = [];
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Job Processor iniciado');

    // Carregar jobs pendentes na inicialização
    this.loadPendingJobs();

    // Executar a cada minuto
    cron.schedule('* * * * *', () => {
      this.processJobs();
    });
  }

  async loadPendingJobs() {
    try {
      const pendingSchedules = await Schedule.findPending();
      console.log(`📋 ${pendingSchedules.length} jobs pendentes carregados`);
    } catch (error) {
      console.error('❌ Erro ao carregar jobs pendentes:', error);
    }
  }

  async processJobs() {
    if (!this.isRunning) return;

    try {
      const pendingSchedules = await Schedule.findPending();
      
      for (const schedule of pendingSchedules) {
        await this.processSchedule(schedule);
      }
    } catch (error) {
      console.error('❌ Erro no processamento de jobs:', error);
    }
  }

  async processSchedule(schedule) {
    const maxAttempts = await Setting.getMaxAttempts();
    
    // Verificar se excedeu tentativas
    if (schedule.attempts >= maxAttempts) {
      await Schedule.updateStatus(schedule.id, 'failed', null, 'Máximo de tentativas excedido');
      await this.sendWebhook(schedule, 'failed', 'Máximo de tentativas excedido');
      return;
    }

    const clientObj = this.clients[schedule.session_name];
    if (!clientObj || !clientObj.client) {
      console.log(`⚠️ Sessão ${schedule.session_name} não encontrada para agendamento ${schedule.id}`);
      await this.scheduleRetry(schedule, 'Sessão não encontrada');
      return;
    }

    try {
      // Incrementar tentativas
      await Schedule.incrementAttempts(schedule.id);

      // Preparar mensagem
      let messageContent = schedule.custom_message || '';
      
      if (!messageContent && schedule.message_content) {
        messageContent = this.processMessageVariables(
          schedule.message_content, 
          schedule.message_variables ? JSON.parse(schedule.message_variables) : {}
        );
      }

      if (!messageContent) {
        throw new Error('Nenhuma mensagem definida');
      }

      // Preparar destinatário
      let chatId = schedule.destination;
      if (!chatId.includes('@c.us') && !chatId.includes('@g.us')) {
        chatId = `${chatId}@c.us`;
      }

      // Enviar mensagem
      const result = await clientObj.client.sendMessage(chatId, messageContent);
      const whatsappMessageId = result.id ? result.id._serialized : null;

      // Marcar como enviado
      await Schedule.updateStatus(schedule.id, 'sent', whatsappMessageId);

      // Log de sucesso
      await Log.create(
        schedule.id,
        schedule.session_name,
        schedule.destination,
        messageContent,
        'sent',
        schedule.attempts + 1,
        whatsappMessageId
      );

      // Webhook de sucesso
      await this.sendWebhook(schedule, 'sent', null, whatsappMessageId);

      // Se for recorrente, reagendar
      if (schedule.schedule_type === 'recurring' && schedule.interval_days) {
        const nextSendAt = new Date(schedule.send_at);
        nextSendAt.setDate(nextSendAt.getDate() + schedule.interval_days);
        await Schedule.reschedule(schedule.id, nextSendAt.toISOString());
      }

      console.log(`✅ Mensagem enviada: ${schedule.session_name} -> ${schedule.destination}`);

    } catch (error) {
      console.error(`❌ Erro ao enviar agendamento ${schedule.id}:`, error.message);
      
      // Log de erro
      await Log.create(
        schedule.id,
        schedule.session_name,
        schedule.destination,
        messageContent || 'Mensagem não definida',
        'failed',
        schedule.attempts + 1,
        null,
        error.message
      );

      // Verificar se deve tentar novamente
      if (schedule.attempts + 1 >= maxAttempts) {
        await Schedule.updateStatus(schedule.id, 'failed', null, error.message);
        await this.sendWebhook(schedule, 'failed', error.message);
      } else {
        await this.scheduleRetry(schedule, error.message);
      }
    }
  }

  async scheduleRetry(schedule, errorMessage) {
    const retryIntervals = await Setting.getRetryIntervals();
    const attemptIndex = Math.min(schedule.attempts, retryIntervals.length - 1);
    const delaySeconds = retryIntervals[attemptIndex];
    
    const nextAttempt = new Date();
    nextAttempt.setSeconds(nextAttempt.getSeconds() + delaySeconds);
    
    await Schedule.reschedule(schedule.id, nextAttempt.toISOString());
    
    console.log(`⏰ Reagendando tentativa ${schedule.attempts + 1} para ${nextAttempt.toLocaleString()}`);
  }

  processMessageVariables(message, variables = {}) {
    const now = new Date();
    const defaultVars = {
      data_hoje: now.toLocaleDateString('pt-BR'),
      quantidade: Math.floor(Math.random() * (250 - 40 + 1)) + 40,
      ...variables
    };

    return message.replace(/{{(.*?)}}/g, (_, key) => {
      return defaultVars[key.trim()] || '';
    });
  }

  async sendWebhook(schedule, status, errorMessage = null, whatsappMessageId = null) {
    try {
      const webhookUrl = await Setting.getWebhookUrl();
      if (!webhookUrl) return;

      const payload = {
        scheduleId: schedule.id.toString(),
        sessao: schedule.session_name,
        destino: schedule.destination,
        mensagem: schedule.custom_message || schedule.message_name || 'Template message',
        midia: null,
        status: status,
        whatsappMessageId: whatsappMessageId,
        timestamp: new Date().toISOString(),
        tentativas: schedule.attempts + 1,
        erro: errorMessage
      };

      await axios.post(webhookUrl, payload, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WhatsApp-Bot-Webhook/1.0'
        }
      });

      console.log(`📡 Webhook enviado: ${status} para agendamento ${schedule.id}`);
    } catch (error) {
      console.error('❌ Erro ao enviar webhook:', error.message);
    }
  }

  stop() {
    this.isRunning = false;
    console.log('⏹️ Job Processor parado');
  }
}

module.exports = JobProcessor;