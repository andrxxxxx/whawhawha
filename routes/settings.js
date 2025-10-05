const express = require('express');
const Setting = require('../models/Setting');
const router = express.Router();

// Obter todas as configurações
router.get('/', async (req, res) => {
  try {
    const settings = await Setting.getAll();
    
    // Não expor configurações sensíveis desnecessariamente
    const publicSettings = {
      webhook_url: settings.webhook_url || '',
      max_attempts: parseInt(settings.max_attempts) || 3,
      retry_intervals: JSON.parse(settings.retry_intervals || '[30, 120, 300]')
    };

    res.json(publicSettings);
  } catch (error) {
    console.error('Erro ao obter configurações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar configurações
router.put('/', async (req, res) => {
  try {
    const { webhook_url, max_attempts, retry_intervals } = req.body;

    // Validações
    if (webhook_url !== undefined) {
      if (webhook_url && !isValidUrl(webhook_url)) {
        return res.status(400).json({ error: 'URL do webhook inválida' });
      }
      await Setting.setWebhookUrl(webhook_url);
    }

    if (max_attempts !== undefined) {
      const attempts = parseInt(max_attempts);
      if (isNaN(attempts) || attempts < 1 || attempts > 10) {
        return res.status(400).json({ error: 'Máximo de tentativas deve ser entre 1 e 10' });
      }
      await Setting.setMaxAttempts(attempts);
    }

    if (retry_intervals !== undefined) {
      if (!Array.isArray(retry_intervals) || retry_intervals.length === 0) {
        return res.status(400).json({ error: 'Intervalos de retry devem ser um array não vazio' });
      }
      
      // Validar se todos os valores são números positivos
      const validIntervals = retry_intervals.every(interval => 
        typeof interval === 'number' && interval > 0
      );
      
      if (!validIntervals) {
        return res.status(400).json({ error: 'Todos os intervalos devem ser números positivos' });
      }
      
      await Setting.setRetryIntervals(retry_intervals);
    }

    // Retornar configurações atualizadas
    const updatedSettings = await Setting.getAll();
    const publicSettings = {
      webhook_url: updatedSettings.webhook_url || '',
      max_attempts: parseInt(updatedSettings.max_attempts) || 3,
      retry_intervals: JSON.parse(updatedSettings.retry_intervals || '[30, 120, 300]')
    };

    res.json(publicSettings);
  } catch (error) {
    console.error('Erro ao atualizar configurações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Função auxiliar para validar URL
function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

module.exports = router;