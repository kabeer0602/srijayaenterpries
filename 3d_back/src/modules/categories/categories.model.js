const { pool } = require('../../config/db');

const CategoriesModel = {
  async findAll({ onlyActive = true } = {}) {
    let sql = 'SELECT * FROM categories';
    if (onlyActive) {
      sql += ' WHERE is_active = TRUE';
    }
    sql += ' ORDER BY name ASC';
    const [rows] = await pool.query(sql);
    return rows;
  },

  async findBySlug(slug) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE slug = ? LIMIT 1',
      [slug]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, slug, description, imageUrl, isActive = true }) {
    const [result] = await pool.execute(
      'INSERT INTO categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, slug, description || null, imageUrl || null, isActive ? 1 : 0]
    );
    return result.insertId;
  },

  async update(id, { name, slug, description, imageUrl, isActive }) {
    await pool.execute(
      `UPDATE categories SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        description = COALESCE(?, description),
        image_url = COALESCE(?, image_url),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        name || null,
        slug || null,
        description || null,
        imageUrl || null,
        isActive !== undefined ? (isActive ? 1 : 0) : null,
        id,
      ]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = CategoriesModel;
