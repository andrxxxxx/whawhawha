const express = require('express');
const path = require('path');
const cors = require('cors');
const { initializeDatabase } = require('../database/database');
const adminRoutes = require('../routes/admin');
const settingsRoutes = require('../routes/settings');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, '../public')));

// Rotas da API
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);

// Rota principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'index.html'));
});

// Rota para o painel admin
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'admin', 'index.html'));
});

// Rota para o dashboard admin
app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'admin', 'dashboard.html'));
});

// Inicializar banco de dados e servidor
async function startServer() {
    try {
        await initializeDatabase();
        console.log('✅ Banco de dados inicializado com sucesso');
        
        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando na porta ${PORT}`);
            console.log(`📱 Aplicação: http://localhost:${PORT}`);
            console.log(`⚙️  Admin: http://localhost:${PORT}/admin`);
        });
    } catch (error) {
        console.error('❌ Erro ao inicializar o servidor:', error);
        process.exit(1);
    }
}

startServer();