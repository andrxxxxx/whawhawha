// Estado global da aplicação
let currentSection = 'dashboard';
let currentUser = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
  checkAuth();
  setupNavigation();
  loadSection('dashboard');
});

// Verificar autenticação
async function checkAuth() {
  try {
    const response = await fetch('/api/admin/me');
    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      document.getElementById('username-display').textContent = data.user.username;
    } else {
      window.location.href = '/admin/';
    }
  } catch (error) {
    window.location.href = '/admin/';
  }
}

// Configurar navegação
function setupNavigation() {
  document.querySelectorAll('[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = e.target.closest('[data-section]').dataset.section;
      loadSection(section);
    });
  });
}

// Carregar seção
async function loadSection(section) {
  // Atualizar navegação ativa
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });
  document.querySelector(`[data-section="${section}"]`).classList.add('active');
  
  // Atualizar título
  const titles = {
    dashboard: 'Dashboard',
    sessions: 'Sessões WhatsApp',
    messages: 'Templates de Mensagens',
    schedules: 'Agendamentos',
    logs: 'Logs e Histórico',
    settings: 'Configurações'
  };
  document.getElementById('page-title').textContent = titles[section];
  
  currentSection = section;
  
  // Carregar conteúdo
  const container = document.getElementById('content-container');
  container.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"></div></div>';
  
  try {
    switch (section) {
      case 'dashboard':
        await loadDashboard();
        break;
      case 'sessions':
        await loadSessions();
        break;
      case 'messages':
        await loadMessages();
        break;
      case 'schedules':
        await loadSchedules();
        break;
      case 'logs':
        await loadLogs();
        break;
      case 'settings':
        await loadSettings();
        break;
    }
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar seção: ${error.message}</div>`;
  }
}

// Dashboard
async function loadDashboard() {
  const container = document.getElementById('content-container');
  
  try {
    // Buscar dados do dashboard
    const [sessionsRes, logsStatsRes, schedulesRes] = await Promise.all([
      fetch('/api/sessoes'),
      fetch('/api/logs/stats'),
      fetch('/api/agendamentos')
    ]);
    
    const sessions = await sessionsRes.json();
    const logsStats = await logsStatsRes.json();
    const schedules = await schedulesRes.json();
    
    const activeSessions = sessions.filter(s => s.status === 'Conectado').length;
    const pendingSchedules = schedules.filter(s => s.status === 'pending').length;
    
    container.innerHTML = `
      <div class="row">
        <div class="col-xl-3 col-md-6 mb-4">
          <div class="card card-stat border-left-primary shadow h-100 py-2">
            <div class="card-body">
              <div class="row no-gutters align-items-center">
                <div class="col mr-2">
                  <div class="text-xs font-weight-bold text-primary text-uppercase mb-1">Sessões Ativas</div>
                  <div class="h5 mb-0 font-weight-bold text-gray-800">${activeSessions}</div>
                </div>
                <div class="col-auto">
                  <i class="bi bi-phone text-primary" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-xl-3 col-md-6 mb-4">
          <div class="card border-left-success shadow h-100 py-2" style="border-left: 4px solid #28a745;">
            <div class="card-body">
              <div class="row no-gutters align-items-center">
                <div class="col mr-2">
                  <div class="text-xs font-weight-bold text-success text-uppercase mb-1">Mensagens Enviadas</div>
                  <div class="h5 mb-0 font-weight-bold text-gray-800">${logsStats.sent || 0}</div>
                </div>
                <div class="col-auto">
                  <i class="bi bi-check-circle text-success" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-xl-3 col-md-6 mb-4">
          <div class="card border-left-warning shadow h-100 py-2" style="border-left: 4px solid #ffc107;">
            <div class="card-body">
              <div class="row no-gutters align-items-center">
                <div class="col mr-2">
                  <div class="text-xs font-weight-bold text-warning text-uppercase mb-1">Agendamentos Pendentes</div>
                  <div class="h5 mb-0 font-weight-bold text-gray-800">${pendingSchedules}</div>
                </div>
                <div class="col-auto">
                  <i class="bi bi-clock text-warning" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-xl-3 col-md-6 mb-4">
          <div class="card border-left-danger shadow h-100 py-2" style="border-left: 4px solid #dc3545;">
            <div class="card-body">
              <div class="row no-gutters align-items-center">
                <div class="col mr-2">
                  <div class="text-xs font-weight-bold text-danger text-uppercase mb-1">Taxa de Sucesso</div>
                  <div class="h5 mb-0 font-weight-bold text-gray-800">${logsStats.successRate || 0}%</div>
                </div>
                <div class="col-auto">
                  <i class="bi bi-graph-up text-danger" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="row">
        <div class="col-lg-6 mb-4">
          <div class="card shadow">
            <div class="card-header py-3">
              <h6 class="m-0 font-weight-bold text-primary">Sessões WhatsApp</h6>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${sessions.map(session => `
                      <tr>
                        <td>${session.nome}</td>
                        <td>
                          <span class="badge ${getStatusBadgeClass(session.status)}">
                            ${session.status}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-lg-6 mb-4">
          <div class="card shadow">
            <div class="card-header py-3">
              <h6 class="m-0 font-weight-bold text-primary">Agendamentos Recentes</h6>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Destino</th>
                      <th>Data</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${schedules.slice(0, 5).map(schedule => `
                      <tr>
                        <td>${schedule.destination}</td>
                        <td>${new Date(schedule.send_at).toLocaleDateString('pt-BR')}</td>
                        <td>
                          <span class="badge ${getScheduleStatusBadgeClass(schedule.status)}">
                            ${schedule.status}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar dashboard: ${error.message}</div>`;
  }
}

// Sessões
async function loadSessions() {
  const container = document.getElementById('content-container');
  
  try {
    const response = await fetch('/api/sessoes');
    const sessions = await response.json();
    
    container.innerHTML = `
      <div class="card shadow">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h6 class="m-0 font-weight-bold text-primary">Sessões WhatsApp</h6>
          <button class="btn btn-primary btn-sm" onclick="showNewSessionModal()">
            <i class="bi bi-plus"></i> Nova Sessão
          </button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Status</th>
                  <th>QR Code</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${sessions.map(session => `
                  <tr>
                    <td>${session.nome}</td>
                    <td>
                      <span class="badge ${getStatusBadgeClass(session.status)}">
                        ${session.status}
                      </span>
                    </td>
                    <td>
                      ${session.qr ? 
                        `<button class="btn btn-sm btn-outline-primary" onclick="showQR('${session.nome}')">Ver QR</button>` : 
                        '<span class="text-muted">N/A</span>'
                      }
                    </td>
                    <td>
                      <button class="btn btn-sm btn-outline-info" onclick="viewChats('${session.nome}')">
                        <i class="bi bi-chat"></i> Chats
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar sessões: ${error.message}</div>`;
  }
}

// Mensagens
async function loadMessages() {
  const container = document.getElementById('content-container');
  
  try {
    const response = await fetch('/api/mensagens');
    const messages = await response.json();
    
    container.innerHTML = `
      <div class="card shadow">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h6 class="m-0 font-weight-bold text-primary">Templates de Mensagens</h6>
          <button class="btn btn-primary btn-sm" onclick="showMessageModal()">
            <i class="bi bi-plus"></i> Nova Mensagem
          </button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Conteúdo</th>
                  <th>Variáveis</th>
                  <th>Mídia</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${messages.map(message => `
                  <tr>
                    <td>${message.name}</td>
                    <td>
                      <div style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;">
                        ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}
                      </div>
                    </td>
                    <td>
                      <span class="badge bg-info">${Object.keys(message.variables || {}).length} vars</span>
                    </td>
                    <td>
                      ${message.media_path ? 
                        '<i class="bi bi-paperclip text-success"></i>' : 
                        '<span class="text-muted">-</span>'
                      }
                    </td>
                    <td>
                      <button class="btn btn-sm btn-outline-primary" onclick="editMessage(${message.id})">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" onclick="deleteMessage(${message.id})">
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar mensagens: ${error.message}</div>`;
  }
}

// Agendamentos
async function loadSchedules() {
  const container = document.getElementById('content-container');
  
  try {
    const response = await fetch('/api/agendamentos');
    const schedules = await response.json();
    
    container.innerHTML = `
      <div class="card shadow">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h6 class="m-0 font-weight-bold text-primary">Agendamentos</h6>
          <button class="btn btn-primary btn-sm" onclick="showScheduleModal()">
            <i class="bi bi-plus"></i> Novo Agendamento
          </button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Sessão</th>
                  <th>Destino</th>
                  <th>Tipo</th>
                  <th>Enviar em</th>
                  <th>Status</th>
                  <th>Tentativas</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${schedules.map(schedule => `
                  <tr>
                    <td>${schedule.id}</td>
                    <td>${schedule.session_name}</td>
                    <td>${schedule.destination}</td>
                    <td>
                      <span class="badge ${schedule.schedule_type === 'recurring' ? 'bg-info' : 'bg-secondary'}">
                        ${schedule.schedule_type === 'recurring' ? 'Recorrente' : 'Único'}
                      </span>
                    </td>
                    <td>${new Date(schedule.send_at).toLocaleString('pt-BR')}</td>
                    <td>
                      <span class="badge ${getScheduleStatusBadgeClass(schedule.status)}">
                        ${schedule.status}
                      </span>
                    </td>
                    <td>${schedule.attempts}</td>
                    <td>
                      <button class="btn btn-sm btn-outline-success" onclick="executeSchedule(${schedule.id})" 
                              ${schedule.status !== 'pending' ? 'disabled' : ''}>
                        <i class="bi bi-play"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-primary" onclick="editSchedule(${schedule.id})">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" onclick="deleteSchedule(${schedule.id})">
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar agendamentos: ${error.message}</div>`;
  }
}

// Logs
async function loadLogs() {
  const container = document.getElementById('content-container');
  
  try {
    const response = await fetch('/api/logs?limit=100');
    const data = await response.json();
    
    container.innerHTML = `
      <div class="card shadow">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h6 class="m-0 font-weight-bold text-primary">Logs de Envio</h6>
          <div>
            <button class="btn btn-outline-secondary btn-sm" onclick="exportLogs()">
              <i class="bi bi-download"></i> Exportar CSV
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Sessão</th>
                  <th>Destino</th>
                  <th>Status</th>
                  <th>Tentativas</th>
                  <th>Erro</th>
                </tr>
              </thead>
              <tbody>
                ${data.logs.map(log => `
                  <tr>
                    <td>${new Date(log.created_at).toLocaleString('pt-BR')}</td>
                    <td>${log.session_name}</td>
                    <td>${log.destination}</td>
                    <td>
                      <span class="badge ${log.status === 'sent' ? 'bg-success' : 'bg-danger'}">
                        ${log.status}
                      </span>
                    </td>
                    <td>${log.attempts}</td>
                    <td>
                      ${log.error_message ? 
                        `<span class="text-danger" title="${log.error_message}">${log.error_message.substring(0, 30)}...</span>` : 
                        '-'
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          ${data.pagination ? `
            <nav>
              <ul class="pagination justify-content-center">
                <li class="page-item ${!data.pagination.hasPrev ? 'disabled' : ''}">
                  <a class="page-link" href="#" onclick="loadLogsPage(${data.pagination.currentPage - 1})">Anterior</a>
                </li>
                <li class="page-item active">
                  <span class="page-link">${data.pagination.currentPage} de ${data.pagination.totalPages}</span>
                </li>
                <li class="page-item ${!data.pagination.hasNext ? 'disabled' : ''}">
                  <a class="page-link" href="#" onclick="loadLogsPage(${data.pagination.currentPage + 1})">Próximo</a>
                </li>
              </ul>
            </nav>
          ` : ''}
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar logs: ${error.message}</div>`;
  }
}

// Configurações
async function loadSettings() {
  const container = document.getElementById('content-container');
  
  try {
    const response = await fetch('/api/settings');
    const settings = await response.json();
    
    container.innerHTML = `
      <div class="row">
        <div class="col-lg-8">
          <div class="card shadow">
            <div class="card-header py-3">
              <h6 class="m-0 font-weight-bold text-primary">Configurações do Sistema</h6>
            </div>
            <div class="card-body">
              <form id="settingsForm">
                <div class="mb-3">
                  <label for="webhook_url" class="form-label">URL do Webhook</label>
                  <input type="url" class="form-control" id="webhook_url" value="${settings.webhook_url || ''}" 
                         placeholder="https://seu-webhook.com/endpoint">
                  <div class="form-text">URL para receber notificações de envio</div>
                </div>
                
                <div class="mb-3">
                  <label for="max_attempts" class="form-label">Máximo de Tentativas</label>
                  <input type="number" class="form-control" id="max_attempts" value="${settings.max_attempts}" 
                         min="1" max="10">
                  <div class="form-text">Número máximo de tentativas para envio</div>
                </div>
                
                <div class="mb-3">
                  <label for="retry_intervals" class="form-label">Intervalos de Retry (segundos)</label>
                  <input type="text" class="form-control" id="retry_intervals" 
                         value="${settings.retry_intervals.join(', ')}"
                         placeholder="30, 120, 300">
                  <div class="form-text">Intervalos entre tentativas, separados por vírgula</div>
                </div>
                
                <div class="d-flex gap-2">
                  <button type="submit" class="btn btn-primary">Salvar Configurações</button>
                  <button type="button" class="btn btn-outline-secondary" onclick="testWebhook()">
                    Testar Webhook
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Setup form handler
    document.getElementById('settingsForm').addEventListener('submit', saveSettings);
  } catch (error) {
    container.innerHTML = `<div class="alert alert-danger">Erro ao carregar configurações: ${error.message}</div>`;
  }
}

// Funções auxiliares
function getStatusBadgeClass(status) {
  switch (status) {
    case 'Conectado': return 'bg-success';
    case 'Desconectado': return 'bg-danger';
    case 'Inicializando': return 'bg-warning';
    case 'Autenticado': return 'bg-info';
    default: return 'bg-secondary';
  }
}

function getScheduleStatusBadgeClass(status) {
  switch (status) {
    case 'sent': return 'bg-success';
    case 'failed': return 'bg-danger';
    case 'pending': return 'bg-warning';
    default: return 'bg-secondary';
  }
}

// Funções de ação
async function refreshData() {
  await loadSection(currentSection);
}

async function logout() {
  try {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/';
  } catch (error) {
    console.error('Erro no logout:', error);
  }
}

// Placeholder functions - implementar conforme necessário
function showNewSessionModal() {
  alert('Funcionalidade em desenvolvimento');
}

function showQR(sessionName) {
  alert(`QR para sessão: ${sessionName}`);
}

function viewChats(sessionName) {
  alert(`Chats da sessão: ${sessionName}`);
}

function showMessageModal() {
  alert('Modal de mensagem em desenvolvimento');
}

function editMessage(id) {
  alert(`Editar mensagem ${id}`);
}

function deleteMessage(id) {
  if (confirm('Tem certeza que deseja deletar esta mensagem?')) {
    alert(`Deletar mensagem ${id}`);
  }
}

function showScheduleModal() {
  alert('Modal de agendamento em desenvolvimento');
}

function editSchedule(id) {
  alert(`Editar agendamento ${id}`);
}

function deleteSchedule(id) {
  if (confirm('Tem certeza que deseja deletar este agendamento?')) {
    alert(`Deletar agendamento ${id}`);
  }
}

async function executeSchedule(id) {
  try {
    const response = await fetch(`/api/agendamentos/${id}/execute`, { method: 'POST' });
    if (response.ok) {
      alert('Agendamento marcado para execução imediata');
      refreshData();
    } else {
      alert('Erro ao executar agendamento');
    }
  } catch (error) {
    alert('Erro de conexão');
  }
}

function loadLogsPage(page) {
  // Implementar paginação de logs
  alert(`Carregar página ${page}`);
}

function exportLogs() {
  window.open('/api/logs/export', '_blank');
}

async function saveSettings(e) {
  e.preventDefault();
  
  const webhookUrl = document.getElementById('webhook_url').value;
  const maxAttempts = parseInt(document.getElementById('max_attempts').value);
  const retryIntervalsStr = document.getElementById('retry_intervals').value;
  
  try {
    const retryIntervals = retryIntervalsStr.split(',').map(s => parseInt(s.trim()));
    
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webhook_url: webhookUrl,
        max_attempts: maxAttempts,
        retry_intervals: retryIntervals
      })
    });
    
    if (response.ok) {
      alert('Configurações salvas com sucesso!');
    } else {
      const error = await response.json();
      alert(`Erro: ${error.error}`);
    }
  } catch (error) {
    alert('Erro ao salvar configurações');
  }
}

async function testWebhook() {
  try {
    const response = await fetch('/api/admin/test-webhook', { method: 'POST' });
    const data = await response.json();
    
    if (response.ok) {
      alert('Webhook testado com sucesso!');
    } else {
      alert(`Erro no teste: ${data.error}`);
    }
  } catch (error) {
    alert('Erro ao testar webhook');
  }
}