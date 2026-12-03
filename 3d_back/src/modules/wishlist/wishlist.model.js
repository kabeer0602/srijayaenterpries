const { pool } = require('../../config/db');

const WishlistModel = {
  async getUserWishlist(userId) {
    const [rows] = await pool.execute(
      `SELECT
        w.id AS wishlist_id, w.created_at AS added_at,
        p.id, p.title, p.slug, p.description, p.price, p.compare_at_price,
        p.gender, p.is_featured, p.is_drop, p.stock_quantity,
        c.name AS category_name, c.slug AS category_slug,
        (
          SELECT image_url FROM product_images
          WHERE product_id = p.id
          ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
        ) AS thumbnail_url
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async isProductInWishlist(userId, productId) {
    const [rows] = await pool.execute(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ? LIMIT 1',
      [userId, productId]
    );
    return rows.length > 0;
  },

  async add(userId, productId) {
    const [result] = await pool.execute(
      'INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)',
      [userId, productId]
    );
    return result.insertId;
  },

  async remove(userId, productId) {
    const [result] = await pool.execute(
      'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = WishlistModel;
