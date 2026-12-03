const { pool } = require('../../config/db');

const ProductsModel = {
  /**
   * Find products with filters, sorting, and pagination
   */
  async findAll({
    categorySlug,
    gender,
    minPrice,
    maxPrice,
    search,
    isFeatured,
    isDrop,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    limit = 20,
    offset = 0,
  }) {
    let baseSql = `
      SELECT
        p.id, p.category_id, p.title, p.slug, p.description, p.price,
        p.compare_at_price, p.sku, p.gender, p.is_featured, p.is_drop,
        p.stock_quantity, p.created_at, p.updated_at,
        c.name AS category_name, c.slug AS category_slug,
        (
          SELECT image_url FROM product_images
          WHERE product_id = p.id
          ORDER BY is_thumbnail DESC, sort_order ASC, id ASC LIMIT 1
        ) AS thumbnail_url
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (categorySlug) {
      baseSql += ' AND c.slug = ?';
      params.push(categorySlug);
    }

    if (gender) {
      baseSql += ' AND p.gender = ?';
      params.push(gender);
    }

    if (minPrice !== undefined && minPrice !== null) {
      baseSql += ' AND p.price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== null) {
      baseSql += ' AND p.price <= ?';
      params.push(Number(maxPrice));
    }

    if (isFeatured !== undefined && isFeatured !== null) {
      baseSql += ' AND p.is_featured = ?';
      params.push(isFeatured ? 1 : 0);
    }

    if (isDrop !== undefined && isDrop !== null) {
      baseSql += ' AND p.is_drop = ?';
      params.push(isDrop ? 1 : 0);
    }

    if (search) {
      baseSql += ' AND (p.title LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Count total matching
    const countSql = `SELECT COUNT(*) AS total FROM (${baseSql}) AS subquery`;
    const [countRows] = await pool.query(countSql, params);
    const total = countRows[0] ? countRows[0].total : 0;

    // Sorting safe list
    const allowedSortFields = {
      price: 'p.price',
      created_at: 'p.created_at',
      title: 'p.title',
    };
    const orderCol = allowedSortFields[sortBy] || 'p.created_at';
    const orderDir = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    baseSql += ` ORDER BY ${orderCol} ${orderDir} LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(baseSql, params);

    return {
      products: rows,
      total,
    };
  },

  /**
   * Find product by slug with images and variants
   */
  async findBySlug(slug) {
    const [products] = await pool.execute(
      `SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.slug = ? LIMIT 1`,
      [slug]
    );

    if (!products || products.length === 0) {
      return null;
    }

    const product = products[0];

    // Fetch images
    const [images] = await pool.execute(
      'SELECT id, image_url, is_thumbnail, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC',
      [product.id]
    );

    // Fetch variants
    const [variants] = await pool.execute(
      `SELECT id, size, color, collar, sleeve, fit, fabric, sku, price_adjustment, stock_quantity 
       FROM product_variants 
       WHERE product_id = ? 
       ORDER BY size ASC, color ASC`,
      [product.id]
    );

    return {
      ...product,
      images,
      variants,
    };
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;

    const [images] = await pool.execute(
      'SELECT id, image_url, is_thumbnail, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC',
      [id]
    );

    const [variants] = await pool.execute(
      `SELECT id, size, color, collar, sleeve, fit, fabric, sku, price_adjustment, stock_quantity 
       FROM product_variants 
       WHERE product_id = ?`,
      [id]
    );

    return {
      ...rows[0],
      images,
      variants,
    };
  },

  /**
   * Create Product inside a Transaction (Product + Images + Variants)
   */
  async createProductWithDetails({ product, images = [], variants = [] }) {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const [pResult] = await connection.execute(
        `INSERT INTO products (
          category_id, title, slug, description, price, compare_at_price,
          sku, gender, is_featured, is_drop, stock_quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.category_id || null,
          product.title,
          product.slug,
          product.description || null,
          product.price,
          product.compare_at_price || null,
          product.sku,
          product.gender || 'unisex',
          product.is_featured ? 1 : 0,
          product.is_drop ? 1 : 0,
          product.stock_quantity || 0,
        ]
      );

      const productId = pResult.insertId;

      // Insert images
      if (images && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          await connection.execute(
            'INSERT INTO product_images (product_id, image_url, is_thumbnail, sort_order) VALUES (?, ?, ?, ?)',
            [productId, img.imageUrl || img.image_url, img.isThumbnail ? 1 : (i === 0 ? 1 : 0), img.sortOrder || i]
          );
        }
      }

      // Insert variants
      if (variants && variants.length > 0) {
        for (const variant of variants) {
          await connection.execute(
            `INSERT INTO product_variants (
              product_id, size, color, collar, sleeve, fit, fabric, sku, price_adjustment, stock_quantity
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              productId,
              variant.size || 'M',
              variant.color || null,
              variant.collar || null,
              variant.sleeve || null,
              variant.fit || null,
              variant.fabric || null,
              variant.sku || null,
              variant.priceAdjustment || variant.price_adjustment || 0.00,
              variant.stockQuantity || variant.stock_quantity || 0
            ]
          );
        }
      }

      await connection.commit();
      return productId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  async updateProduct(id, productData) {
    const fields = [];
    const values = [];

    const allowed = [
      'category_id', 'title', 'slug', 'description', 'price',
      'compare_at_price', 'sku', 'gender', 'is_featured', 'is_drop', 'stock_quantity'
    ];

    allowed.forEach((key) => {
      if (productData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(productData[key]);
      }
    });

    if (fields.length > 0) {
      values.push(id);
      await pool.execute(
        `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
    }

    return this.findById(id);
  },

  async deleteProduct(id) {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async getBestsellers(limit = 8) {
    const [rows] = await pool.query(
      `SELECT
        p.id, p.title, p.slug, p.price, p.compare_at_price, p.gender,
        c.name AS category_name,
        (
          SELECT image_url FROM product_images
          WHERE product_id = p.id
          ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
        ) AS thumbnail_url
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_featured = 1
       ORDER BY p.id DESC
       LIMIT ?`,
      [Number(limit)]
    );
    return rows;
  },

  async getDrops(limit = 8) {
    const [rows] = await pool.query(
      `SELECT
        p.id, p.title, p.slug, p.price, p.compare_at_price, p.gender,
        c.name AS category_name,
        (
          SELECT image_url FROM product_images
          WHERE product_id = p.id
          ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
        ) AS thumbnail_url
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_drop = 1
       ORDER BY p.created_at DESC
       LIMIT ?`,
      [Number(limit)]
    );
    return rows;
  },
};

module.exports = ProductsModel;
