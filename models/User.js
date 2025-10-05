const { database } = require('../database/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(username, password) {
    const passwordHash = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO users (username, password_hash) VALUES (?, ?)';
    return await database.run(sql, [username, passwordHash]);
  }

  static async findByUsername(username) {
    const sql = 'SELECT * FROM users WHERE username = ?';
    return await database.get(sql, [username]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM users WHERE id = ?';
    return await database.get(sql, [id]);
  }

  static async count() {
    const sql = 'SELECT COUNT(*) as count FROM users';
    const result = await database.get(sql);
    return result.count;
  }

  static async exists() {
    const count = await this.count();
    return count > 0;
  }

  static async validatePassword(username, password) {
    const user = await this.findByUsername(username);
    if (!user) {
      return false;
    }
    return await bcrypt.compare(password, user.password_hash);
  }

  static async getAll() {
    const sql = 'SELECT id, username, created_at FROM users ORDER BY created_at DESC';
    return await database.all(sql);
  }

  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    return await database.run(sql, [id]);
  }
}

module.exports = User;