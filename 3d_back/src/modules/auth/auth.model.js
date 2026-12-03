const { pool } = require('../../config/db');

/**
 * Auth Model - Pure raw SQL queries using pool.execute
 */
const AuthModel = {
  async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, password_hash, phone, google_id, avatar_url, role, created_at, updated_at
       FROM users WHERE email = ? LIMIT 1`,
      [email.toLowerCase().trim()]
    );
    return rows[0] || null;
  },

  async findByGoogleId(googleId) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, password_hash, phone, google_id, avatar_url, role, created_at, updated_at
       FROM users WHERE google_id = ? LIMIT 1`,
      [googleId]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, google_id, avatar_url, role, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  async createUser({ name, email, passwordHash = null, phone = null, googleId = null, avatarUrl = null, role = 'customer' }) {
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password_hash, phone, google_id, avatar_url, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        email.toLowerCase().trim(),
        passwordHash || null,
        phone || null,
        googleId || null,
        avatarUrl || null,
        role,
      ]
    );
    return result.insertId;
  },

  async updateGoogleInfo(id, googleId, avatarUrl = null) {
    await pool.execute(
      'UPDATE users SET google_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?',
      [googleId, avatarUrl || null, id]
    );
    return this.findById(id);
  },
};

module.exports = AuthModel;
