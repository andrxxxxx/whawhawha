const { initializeDatabase } = require('../database/database');
const Setting = require('../models/Setting');

async function migrate() {
  try {
    console.log('🔄 Iniciando migração de dados...');
    
    // Inicializar banco de dados
    await initializeDatabase();
    console.log('✅ Banco de dados inicializado com sucesso');
    
    // Aguardar um pouco para garantir que as tabelas foram criadas
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Configurações padrão
    const defaultSettings = [
      { key: 'webhook_url', value: '' },
      { key: 'admin_created', value: 'false' },
      { key: 'system_initialized', value: 'true' }
    ];
    
    console.log('📝 Inserindo configurações padrão...');
    
    for (const setting of defaultSettings) {
      try {
        const exists = await Setting.get(setting.key);
        if (!exists) {
          await Setting.set(setting.key, setting.value);
          console.log(`✅ Configuração '${setting.key}' criada`);
        } else {
          console.log(`ℹ️  Configuração '${setting.key}' já existe`);
        }
      } catch (error) {
        console.log(`⚠️  Erro ao criar configuração '${setting.key}':`, error.message);
      }
    }
    
    console.log('🎉 Migração concluída com sucesso!');
    console.log('');
    console.log('📋 Próximos passos:');
    console.log('1. Execute: npm start');
    console.log('2. Acesse: http://localhost:3000/admin');
    console.log('3. Crie sua conta de administrador');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    process.exit(1);
  }
}

migrate();