const express = require('express');
const session = require('express-session');
const User = require('../models/User');
const Setting = require('../models/Setting');
const axios = require('axios');
const router = express.Router();

// Configurar sessões
router.use(session({
  secret: 'whatsapp-bot-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // true apenas para HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// Setup inicial - criar primeiro usuário admin
router.post('/setup', async (req, res) => {
  try {
    const userExists = await User.exists();
    if (userExists) {
      return res.status(400).json({ error: 'Setup já foi realizado' });
    }

    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username e password são obrigatórios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }

    await User.create(username, password);
    await Setting.set('admin_created', 'true');

    res.json({ success: true, message: 'Admin criado com sucesso' });
  } catch (error) {
    console.error('Erro no setup:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username e password são obrigatórios' });
    }

    const isValid = await User.validatePassword(username, password);
    if (!isValid) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = await User.findByUsername(username);
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ 
      success: true, 
      user: { 
        id: user.id, 
        username: user.username 
      } 
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao fazer logout' });
    }
    res.json({ success: true });
  });
});

// Verificar status de autenticação
router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado' });
  }

  res.json({
    user: {
      id: req.session.userId,
      username: req.session.username
    }
  });
});

// Verificar se precisa de setup
router.get('/setup-status', async (req, res) => {
  try {
    const userExists = await User.exists();
    res.json({ setupRequired: !userExists });
  } catch (error) {
    console.error('Erro ao verificar setup:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Testar webhook
router.post('/test-webhook', async (req, res) => {
  try {
    const webhookUrl = await Setting.getWebhookUrl();
    if (!webhookUrl) {
      return res.status(400).json({ error: 'URL do webhook não configurada' });
    }

    const testPayload = {
      scheduleId: "test-" + Date.now(),
      sessao: "test-session",
      destino: "5511999999999@c.us",
      mensagem: "Mensagem de teste do webhook",
      midia: null,
      status: "sent",
      whatsappMessageId: "test_message_id",
      timestamp: new Date().toISOString(),
      tentativas: 1,
      erro: null
    };

    const response = await axios.post(webhookUrl, testPayload, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WhatsApp-Bot-Webhook/1.0'
      }
    });

    res.json({ 
      success: true, 
      message: 'Webhook testado com sucesso',
      status: response.status,
      data: response.data
    });
  } catch (error) {
    console.error('Erro ao testar webhook:', error);
    res.status(500).json({ 
      error: 'Erro ao testar webhook',
      details: error.message
    });
  }
});

module.exports = router;