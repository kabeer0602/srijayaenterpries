const { pool } = require('../../config/db');

const UsersModel = {
  async getProfile(userId) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    return rows[0] || null;
  },

  async updateProfile(userId, { name, phone }) {
    await pool.execute(
      'UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone) WHERE id = ?',
      [name || null, phone || null, userId]
    );
    return this.getProfile(userId);
  },

  async getAllUsers({ limit = 20, offset = 0, role = null }) {
    let sql = 'SELECT id, name, email, phone, role, created_at FROM users';
    const params = [];

    if (role) {
      sql += ' WHERE role = ?';
      params.push(role);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(sql, params);

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM users ${role ? 'WHERE role = ?' : ''}`,
      role ? [role] : []
    );

    return {
      users: rows,
      total: countResult[0].total,
    };
  },

  // Addresses
  async getUserAddresses(userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [userId]
    );
    return rows;
  },

  async getAddressById(addressId, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
      [addressId, userId]
    );
    return rows[0] || null;
  },

  async createAddress(userId, { firstName, lastName, streetAddress, city, state, postalCode, country = 'India', isDefault = false }) {
    if (isDefault) {
      await pool.execute('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
    }

    const [result] = await pool.execute(
      `INSERT INTO addresses (user_id, first_name, last_name, street_address, city, state, postal_code, country, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, firstName, lastName, streetAddress, city, state, postalCode, country, isDefault ? 1 : 0]
    );
    return result.insertId;
  },

  async updateAddress(addressId, userId, { firstName, lastName, streetAddress, city, state, postalCode, country, isDefault }) {
    if (isDefault) {
      await pool.execute('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
    }

    await pool.execute(
      `UPDATE addresses SET
        first_name = COALESCE(?, first_name),
        last_name = COALESCE(?, last_name),
        street_address = COALESCE(?, street_address),
        city = COALESCE(?, city),
        state = COALESCE(?, state),
        postal_code = COALESCE(?, postal_code),
        country = COALESCE(?, country),
        is_default = COALESCE(?, is_default)
       WHERE id = ? AND user_id = ?`,
      [
        firstName || null,
        lastName || null,
        streetAddress || null,
        city || null,
        state || null,
        postalCode || null,
        country || null,
        isDefault !== undefined ? (isDefault ? 1 : 0) : null,
        addressId,
        userId,
      ]
    );
    return this.getAddressById(addressId, userId);
  },

  async deleteAddress(addressId, userId) {
    const [result] = await pool.execute(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [addressId, userId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = UsersModel;
