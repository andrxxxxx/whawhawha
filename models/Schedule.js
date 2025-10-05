const db = require('../database/database');

class Schedule {
  static async create(sessionName, destination, messageId, customMessage, scheduleType, sendAt, intervalDays = null) {
    const result = await db.run(
      `INSERT INTO schedules (session_name, destination, message_id, custom_message, schedule_type, send_at, interval_days) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [sessionName, destination, messageId, customMessage, scheduleType, sendAt, intervalDays]
    );
    return result.id;
  }

  static async findById(id) {
    return await db.get('SELECT * FROM schedules WHERE id = ?', [id]);
  }

  static async findAll() {
    return await db.all(`
      SELECT s.*, m.name as message_name, m.content as message_content 
      FROM schedules s 
      LEFT JOIN messages m ON s.message_id = m.id 
      ORDER BY s.created_at DESC
    `);
  }

  static async findPending() {
    return await db.all(`
      SELECT s.*, m.name as message_name, m.content as message_content, m.variables as message_variables
      FROM schedules s 
      LEFT JOIN messages m ON s.message_id = m.id 
      WHERE s.status = 'pending' AND s.send_at <= datetime('now')
      ORDER BY s.send_at ASC
    `);
  }

  static async update(id, sessionName, destination, messageId, customMessage, scheduleType, sendAt, intervalDays = null) {
    await db.run(
      `UPDATE schedules SET session_name = ?, destination = ?, message_id = ?, custom_message = ?, 
       schedule_type = ?, send_at = ?, interval_days = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [sessionName, destination, messageId, customMessage, scheduleType, sendAt, intervalDays, id]
    );
  }

  static async updateStatus(id, status, whatsappMessageId = null, errorMessage = null) {
    await db.run(
      'UPDATE schedules SET status = ?, whatsapp_message_id = ?, error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, whatsappMessageId, errorMessage, id]
    );
  }

  static async incrementAttempts(id) {
    await db.run(
      'UPDATE schedules SET attempts = attempts + 1, last_attempt = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
  }

  static async reschedule(id, newSendAt) {
    await db.run(
      'UPDATE schedules SET send_at = ?, status = "pending", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newSendAt, id]
    );
  }

  static async delete(id) {
    await db.run('DELETE FROM schedules WHERE id = ?', [id]);
  }
}

module.exports = Schedule;