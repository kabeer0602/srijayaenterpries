const { pool } = require('../../config/db');

const CartModel = {
  async getUserCartItems(userId) {
    const [rows] = await pool.execute(
      `SELECT
        c.id, c.user_id, c.product_id, c.variant_id, c.quantity, c.created_at, c.updated_at,
        p.title, p.slug, p.price, p.compare_at_price, p.sku,
        p.stock_quantity AS product_stock,
        v.size AS variant_size, v.color AS variant_color,
        v.stock_quantity AS variant_stock,
        (
          SELECT image_url FROM product_images
          WHERE product_id = p.id
          ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
        ) AS thumbnail_url
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       LEFT JOIN product_variants v ON c.variant_id = v.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async findCartItem(userId, productId, variantId = null) {
    let sql = 'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?';
    const params = [userId, productId];

    if (variantId) {
      sql += ' AND variant_id = ?';
      params.push(variantId);
    } else {
      sql += ' AND variant_id IS NULL';
    }

    const [rows] = await pool.execute(sql, params);
    return rows[0] || null;
  },

  async findById(cartItemId, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM cart_items WHERE id = ? AND user_id = ? LIMIT 1',
      [cartItemId, userId]
    );
    return rows[0] || null;
  },

  async addItem(userId, productId, variantId, quantity) {
    const [result] = await pool.execute(
      'INSERT INTO cart_items (user_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
      [userId, productId, variantId || null, quantity]
    );
    return result.insertId;
  },

  async updateQuantity(cartItemId, userId, quantity) {
    await pool.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, cartItemId, userId]
    );
    return this.findById(cartItemId, userId);
  },

  async removeItem(cartItemId, userId) {
    const [result] = await pool.execute(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [cartItemId, userId]
    );
    return result.affectedRows > 0;
  },

  async clearUserCart(userId) {
    const [result] = await pool.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    return result.affectedRows;
  },
};

module.exports = CartModel;
