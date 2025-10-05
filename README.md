# 🤖 WhatsApp Bot Agendador

Sistema completo para agendamento e envio automatizado de mensagens via WhatsApp, com painel administrativo web.

## 📋 Funcionalidades

- ✅ Agendamento de mensagens para grupos específicos
- ✅ Painel administrativo web com autenticação
- ✅ Sistema de logs e monitoramento
- ✅ Suporte a múltiplos grupos (RJ, SP, Vagas)
- ✅ Webhook para recebimento de status de entrega
- ✅ Interface de calendário para visualização de agendamentos
- ✅ Processamento automático de mensagens em fila

## 🚀 Instalação e Configuração

### 1. Pré-requisitos

- Node.js (versão 14 ou superior)
- npm ou yarn
- Banco de dados SQLite (criado automaticamente)

### 2. Instalação

```bash
# Clone o repositório
git clone <seu-repositorio>
cd whatsapp-bot-agendador

# Instale as dependências
npm install
```

### 3. Configuração Inicial

```bash
# Execute a migração do banco de dados
node scripts/migrate.js

# Inicie o servidor
npm start
```

### 4. Primeiro Acesso

1. Acesse `http://localhost:3000/admin`
2. Na primeira vez, você será solicitado a criar uma conta de administrador
3. Preencha os dados e clique em "Criar Conta Admin"
4. Após a criação, você será redirecionado para o dashboard

## 🔧 Configuração do Sistema

### Configurações no Painel Admin

Acesse o dashboard em `http://localhost:3000/admin/dashboard` e configure:

1. **URL do Webhook**: Para receber status de entrega das mensagens
2. **Configurações de Grupos**: Gerencie os grupos disponíveis
3. **Mensagens Padrão**: Configure templates de mensagens

### Estrutura de Grupos

Os grupos são organizados em arquivos JSON na pasta `grupos/`:
- `grupos_rj.json` - Grupos do Rio de Janeiro
- `grupos_sp.json` - Grupos de São Paulo  
- `grupos_vagas.json` - Grupos de vagas de emprego

## 📱 Como Usar

### 1. Interface Principal
- Acesse `http://localhost:3000` para a interface de agendamento
- Selecione o tipo de mensagem, grupos e horário
- Confirme o agendamento

### 2. Painel Administrativo
- Acesse `http://localhost:3000/admin` para fazer login
- Dashboard com estatísticas e controles
- Visualização de logs e mensagens enviadas

### 3. API Endpoints

#### Autenticação
- `POST /api/admin/login` - Login do administrador
- `POST /api/admin/setup` - Configuração inicial (primeira vez)
- `GET /api/admin/setup-status` - Verificar se precisa de setup

#### Configurações
- `GET /api/settings` - Obter configurações
- `POST /api/settings` - Salvar configurações
- `POST /api/admin/test-webhook` - Testar webhook

## 🗂️ Estrutura do Projeto

```
├── app.js                 # Servidor principal
├── database/
│   └── database.js        # Configuração do banco SQLite
├── models/                # Modelos de dados
│   ├── User.js           # Modelo de usuário
│   ├── Setting.js        # Configurações do sistema
│   ├── Schedule.js       # Agendamentos
│   └── Message.js        # Mensagens
├── routes/               # Rotas da API
│   ├── admin.js         # Rotas administrativas
│   └── settings.js      # Rotas de configurações
├── middleware/
│   └── auth.js          # Middleware de autenticação
├── services/
│   └── JobProcessor.js  # Processador de jobs
├── utils/               # Utilitários
│   ├── scheduler.js     # Agendador de tarefas
│   ├── messageProcessor.js # Processador de mensagens
│   └── geradorMensagem.js  # Gerador de mensagens
├── public/              # Arquivos estáticos
│   ├── index.html       # Interface principal
│   ├── admin/           # Painel administrativo
│   └── src/             # Scripts do frontend
└── grupos/              # Configurações de grupos
```

## 🔍 Logs e Monitoramento

- **Logs de envio**: `logs/log-envios.txt`
- **Banco de dados**: `database.db` (criado automaticamente)
- **Configurações**: Armazenadas no banco de dados

## 🛠️ Desenvolvimento

### Scripts Disponíveis

```bash
# Iniciar servidor
npm start

# Executar migração do banco
node scripts/migrate.js

# Modo desenvolvimento (se configurado)
npm run dev
```

### Banco de Dados

O sistema usa SQLite com as seguintes tabelas:
- `users` - Usuários administrativos
- `settings` - Configurações do sistema
- `schedules` - Agendamentos de mensagens
- `messages` - Log de mensagens enviadas

## 🚨 Solução de Problemas

### Problema: "Não consigo fazer login no admin"
**Solução**: Execute `node scripts/migrate.js` para criar o banco de dados, depois acesse `/admin` para criar a primeira conta.

### Problema: "Banco de dados não é criado"
**Solução**: Verifique se tem permissões de escrita na pasta do projeto e execute o script de migração.

### Problema: "Webhook não funciona"
**Solução**: Configure a URL do webhook no painel admin e teste usando o botão "Testar Webhook".

## 📞 Suporte

Para problemas ou dúvidas:
1. Verifique os logs em `logs/log-envios.txt`
2. Acesse o painel admin para diagnósticos
3. Execute `node scripts/migrate.js` se houver problemas com o banco

## 🔐 Segurança

- Senhas são criptografadas com bcrypt
- Sessões seguras para autenticação
- Validação de entrada em todas as rotas
- Logs de auditoria para ações administrativas

---

**Versão**: 1.0.0  
**Última atualização**: $(date)