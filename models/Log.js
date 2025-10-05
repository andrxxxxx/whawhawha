const db = require('../database/database');

class Log {
  static async create(scheduleId, sessionName, destination, messageContent, status, attempts = 1, whatsappMessageId = null, errorMessage = null) {
    const result = await db.run(
      `INSERT INTO logs (schedule_id, session_name, destination, message_content, status, attempts, whatsapp_message_id, error_message) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [scheduleId, sessionName, destination, messageContent, status, attempts, whatsappMessageId, errorMessage]
    );
    return result.id;
  }

  static async findAll(limit = 100, offset = 0) {
    return await db.all(
      'SELECT * FROM logs ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
  }

  static async findByStatus(status, limit = 100, offset = 0) {
    return await db.all(
      'SELECT * FROM logs WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [status, limit, offset]
    );
  }

  static async findBySession(sessionName, limit = 100, offset = 0) {
    return await db.all(
      'SELECT * FROM logs WHERE session_name = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [sessionName, limit, offset]
    );
  }

  static async count() {
    const result = await db.get('SELECT COUNT(*) as count FROM logs');
    return result.count;
  }

  static async countByStatus(status) {
    const result = await db.get('SELECT COUNT(*) as count FROM logs WHERE status = ?', [status]);
    return result.count;
  }
}

module.exports = Log;