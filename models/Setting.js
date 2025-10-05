const { database } = require('../database/database');

class Setting {
  static async get(key) {
    const sql = 'SELECT value FROM settings WHERE key = ?';
    const result = await database.get(sql, [key]);
    return result ? result.value : null;
  }

  static async set(key, value) {
    const sql = `
      INSERT INTO settings (key, value, updated_at) 
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET 
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `;
    return await database.run(sql, [key, value]);
  }

  static async getAll() {
    const sql = 'SELECT * FROM settings ORDER BY key';
    return await database.all(sql);
  }

  static async delete(key) {
    const sql = 'DELETE FROM settings WHERE key = ?';
    return await database.run(sql, [key]);
  }

  // Métodos específicos para configurações comuns
  static async getWebhookUrl() {
    return await this.get('webhook_url');
  }

  static async setWebhookUrl(url) {
    return await this.set('webhook_url', url);
  }

  static async isAdminCreated() {
    const value = await this.get('admin_created');
    return value === 'true';
  }

  static async setAdminCreated(created = true) {
    return await this.set('admin_created', created.toString());
  }
}

module.exports = Setting;