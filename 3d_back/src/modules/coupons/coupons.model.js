const { pool } = require('../../config/db');

const CouponsModel = {
  async findByCode(code) {
    const [rows] = await pool.execute(
      'SELECT * FROM coupons WHERE code = ? LIMIT 1',
      [code.toUpperCase().trim()]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM coupons WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },

  async getAllCoupons({ onlyActive = false } = {}) {
    let sql = 'SELECT * FROM coupons';
    if (onlyActive) {
      sql += ' WHERE is_active = 1 AND (expires_at IS NULL OR expires_at > NOW())';
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql);
    return rows;
  },

  async create({
    code,
    discountType,
    discountValue,
    minOrderAmount = 0,
    maxDiscount = null,
    maxUses = 1000,
    expiresAt = null,
    isActive = true,
  }) {
    const [result] = await pool.execute(
      `INSERT INTO coupons (
        code, discount_type, discount_value, min_order_amount,
        max_discount, max_uses, expires_at, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code.toUpperCase().trim(),
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscount,
        maxUses,
        expiresAt,
        isActive ? 1 : 0,
      ]
    );
    return result.insertId;
  },

  async incrementUsage(code, connection = null) {
    const conn = connection || pool;
    await conn.execute(
      'UPDATE coupons SET used_count = used_count + 1 WHERE code = ?',
      [code]
    );
  },

  async update(id, {
    code,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscount,
    maxUses,
    expiresAt,
    isActive,
  }) {
    await pool.execute(
      `UPDATE coupons SET
        code = COALESCE(?, code),
        discount_type = COALESCE(?, discount_type),
        discount_value = COALESCE(?, discount_value),
        min_order_amount = COALESCE(?, min_order_amount),
        max_discount = COALESCE(?, max_discount),
        max_uses = COALESCE(?, max_uses),
        expires_at = COALESCE(?, expires_at),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        code ? code.toUpperCase().trim() : null,
        discountType || null,
        discountValue !== undefined ? discountValue : null,
        minOrderAmount !== undefined ? minOrderAmount : null,
        maxDiscount !== undefined ? maxDiscount : null,
        maxUses !== undefined ? maxUses : null,
        expiresAt || null,
        isActive !== undefined ? (isActive ? 1 : 0) : null,
        id,
      ]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = CouponsModel;

