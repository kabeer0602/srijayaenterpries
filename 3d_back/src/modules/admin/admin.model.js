const { pool } = require('../../config/db');

const AdminModel = {
  /**
   * Executive Dashboard Statistics
   */
  async getDashboardStats() {
    // 1. Total Revenue & Orders
    const [revenueRows] = await pool.execute(`
      SELECT
        COALESCE(SUM(total_amount), 0) AS total_revenue,
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS total_paid_revenue,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END), 0) AS total_paid_orders
      FROM orders
    `);

    // 2. Revenue This Month
    const [monthRevenue] = await pool.execute(`
      SELECT COALESCE(SUM(total_amount), 0) AS month_revenue, COUNT(*) AS month_orders
      FROM orders
      WHERE payment_status = 'paid' AND created_at >= DATE_SUB(CURDATE(), INTERVAL DAYOFMONTH(CURDATE()) - 1 DAY)
    `);

    // 3. Orders Breakdown by Status
    const [statusBreakdown] = await pool.execute(`
      SELECT order_status, COUNT(*) AS count
      FROM orders
      GROUP BY order_status
    `);

    // 4. Total Customers
    const [customerRows] = await pool.execute(`
      SELECT
        COUNT(*) AS total_users,
        COALESCE(SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END), 0) AS total_customers,
        COALESCE(SUM(CASE WHEN role = 'vip' THEN 1 ELSE 0 END), 0) AS total_vip,
        COALESCE(SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END), 0) AS total_admins
      FROM users
    `);

    // 5. Total Products & Low Stock
    const [productRows] = await pool.execute(`
      SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(CASE WHEN stock_quantity <= 5 THEN 1 ELSE 0 END), 0) AS low_stock_products
      FROM products
    `);

    // 6. Recent 5 Orders with Customer Info
    const [recentOrders] = await pool.execute(`
      SELECT
        o.id, o.user_id, o.total_amount, o.payment_status, o.order_status,
        o.payment_method, o.created_at,
        u.name AS customer_name, u.email AS customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    // 7. Last 6 Months Sales Trend
    const [salesTrend] = await pool.execute(`
      SELECT
        DATE_FORMAT(created_at, '%b %Y') AS month,
        DATE_FORMAT(created_at, '%Y-%m') AS sort_month,
        COALESCE(SUM(total_amount), 0) AS revenue,
        COUNT(*) AS orders_count
      FROM orders
      WHERE payment_status = 'paid' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY sort_month, month
      ORDER BY sort_month ASC
    `);

    // Format status breakdown map
    const orderStatuses = {
      processing: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    statusBreakdown.forEach((row) => {
      if (orderStatuses[row.order_status] !== undefined) {
        orderStatuses[row.order_status] = row.count;
      }
    });

    return {
      revenue: {
        total: parseFloat(revenueRows[0].total_paid_revenue),
        allOrdersTotal: parseFloat(revenueRows[0].total_revenue),
        thisMonth: parseFloat(monthRevenue[0].month_revenue),
        thisMonthOrders: monthRevenue[0].month_orders,
      },
      orders: {
        total: revenueRows[0].total_orders,
        paid: revenueRows[0].total_paid_orders,
        byStatus: orderStatuses,
      },
      users: {
        total: customerRows[0].total_users,
        customers: customerRows[0].total_customers,
        vip: customerRows[0].total_vip,
        admins: customerRows[0].total_admins,
      },
      inventory: {
        totalProducts: productRows[0].total_products,
        lowStockAlerts: productRows[0].low_stock_products,
      },
      recentOrders,
      salesTrend,
    };
  },

  /**
   * Low Stock Inventory Query
   */
  async getLowStockInventory(threshold = 5) {
    const [products] = await pool.execute(
      `SELECT
        p.id, p.title, p.slug, p.sku, p.stock_quantity, p.price,
        c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.stock_quantity <= ?
       ORDER BY p.stock_quantity ASC`,
      [Number(threshold)]
    );

    const [variants] = await pool.execute(
      `SELECT
        pv.id AS variant_id, pv.product_id, pv.size, pv.color, pv.stock_quantity,
        p.title AS product_title, p.sku AS product_sku
       FROM product_variants pv
       JOIN products p ON pv.product_id = p.id
       WHERE pv.stock_quantity <= ?
       ORDER BY pv.stock_quantity ASC`,
      [Number(threshold)]
    );

    return {
      lowStockProducts: products,
      lowStockVariants: variants,
    };
  },

  /**
   * Update Product Stock directly
   */
  async updateProductStock(productId, newStock) {
    await pool.execute('UPDATE products SET stock_quantity = ? WHERE id = ?', [
      Number(newStock),
      productId,
    ]);
    const [rows] = await pool.execute(
      'SELECT id, title, sku, stock_quantity FROM products WHERE id = ?',
      [productId]
    );
    return rows[0] || null;
  },

  /**
   * Update Variant Stock directly
   */
  async updateVariantStock(variantId, newStock) {
    await pool.execute('UPDATE product_variants SET stock_quantity = ? WHERE id = ?', [
      Number(newStock),
      variantId,
    ]);
    const [rows] = await pool.execute(
      'SELECT id, product_id, size, color, stock_quantity FROM product_variants WHERE id = ?',
      [variantId]
    );
    return rows[0] || null;
  },

  /**
   * Customer Details with aggregate metrics
   */
  async getCustomersList({ limit = 20, offset = 0, search = '', role = '' }) {
    let sql = `
      SELECT
        u.id, u.name, u.email, u.phone, u.role, u.created_at,
        COUNT(DISTINCT o.id) AS total_orders,
        COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_amount ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    if (role) {
      sql += ' AND u.role = ?';
      params.push(role);
    }

    sql += ' GROUP BY u.id ORDER BY u.created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(sql, params);

    // Count query
    let countSql = 'SELECT COUNT(*) AS total FROM users WHERE 1=1';
    const countParams = [];
    if (search) {
      countSql += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const s = `%${search}%`;
      countParams.push(s, s, s);
    }
    if (role) {
      countSql += ' AND role = ?';
      countParams.push(role);
    }
    const [countRows] = await pool.query(countSql, countParams);

    return {
      customers: rows,
      total: countRows[0].total,
    };
  },

  /**
   * Customer single detailed profile with orders and addresses
   */
  async getCustomerDetails(customerId) {
    const [users] = await pool.execute(
      'SELECT id, name, email, phone, role, google_id, avatar_url, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
      [customerId]
    );
    if (!users[0]) return null;

    const [addresses] = await pool.execute(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [customerId]
    );

    const [orders] = await pool.execute(
      `SELECT id, subtotal, discount_amount, coupon_code, shipping_fee, total_amount, payment_status, order_status, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [customerId]
    );

    return {
      customer: users[0],
      addresses,
      orders,
    };
  },

  /**
   * Update User Role (e.g. promote to 'vip' or 'admin')
   */
  async updateUserRole(userId, newRole) {
    await pool.execute('UPDATE users SET role = ? WHERE id = ?', [newRole, userId]);
    const [rows] = await pool.execute('SELECT id, name, email, role FROM users WHERE id = ?', [
      userId,
    ]);
    return rows[0] || null;
  },

  /**
   * Delete customer account
   */
  async deleteCustomer(userId) {
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows > 0;
  },

  /**
   * Add Product Image
   */
  async addProductImage(productId, { imageUrl, isThumbnail = false, sortOrder = 0 }) {
    if (isThumbnail) {
      await pool.execute('UPDATE product_images SET is_thumbnail = 0 WHERE product_id = ?', [
        productId,
      ]);
    }
    const [result] = await pool.execute(
      'INSERT INTO product_images (product_id, image_url, is_thumbnail, sort_order) VALUES (?, ?, ?, ?)',
      [productId, imageUrl, isThumbnail ? 1 : 0, sortOrder]
    );
    return { id: result.insertId, productId, imageUrl, isThumbnail, sortOrder };
  },

  /**
   * Add Multiple Product Images
   */
  async addMultipleProductImages(productId, images = []) {
    const inserted = [];
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const [res] = await pool.execute(
        'INSERT INTO product_images (product_id, image_url, is_thumbnail, sort_order) VALUES (?, ?, ?, ?)',
        [productId, img.imageUrl || img, img.isThumbnail ? 1 : (i === 0 ? 1 : 0), img.sortOrder || i]
      );
      inserted.push({ id: res.insertId, productId, imageUrl: img.imageUrl || img });
    }
    return inserted;
  },

  /**
   * Delete Product Image
   */
  async deleteProductImage(imageId) {
    const [result] = await pool.execute('DELETE FROM product_images WHERE id = ?', [imageId]);
    return result.affectedRows > 0;
  },

  /**
   * Add Product Variant with Full Tailoring Garment Matrix
   */
  async addProductVariant(productId, {
    size,
    color,
    collar = null,
    sleeve = null,
    fit = null,
    fabric = null,
    sku = null,
    priceAdjustment = 0.00,
    stockQuantity = 0,
  }) {
    const [result] = await pool.execute(
      `INSERT INTO product_variants (
        product_id, size, color, collar, sleeve, fit, fabric, sku, price_adjustment, stock_quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        productId,
        size,
        color,
        collar || null,
        sleeve || null,
        fit || null,
        fabric || null,
        sku || null,
        Number(priceAdjustment) || 0.00,
        Number(stockQuantity) || 0,
      ]
    );
    return {
      id: result.insertId,
      productId,
      size,
      color,
      collar,
      sleeve,
      fit,
      fabric,
      sku,
      priceAdjustment: Number(priceAdjustment) || 0.00,
      stockQuantity: Number(stockQuantity) || 0,
    };
  },

  /**
   * Update Product Variant
   */
  async updateProductVariant(variantId, data) {
    await pool.execute(
      `UPDATE product_variants SET
        size = COALESCE(?, size),
        color = COALESCE(?, color),
        collar = COALESCE(?, collar),
        sleeve = COALESCE(?, sleeve),
        fit = COALESCE(?, fit),
        fabric = COALESCE(?, fabric),
        sku = COALESCE(?, sku),
        price_adjustment = COALESCE(?, price_adjustment),
        stock_quantity = COALESCE(?, stock_quantity)
       WHERE id = ?`,
      [
        data.size || null,
        data.color || null,
        data.collar || null,
        data.sleeve || null,
        data.fit || null,
        data.fabric || null,
        data.sku || null,
        data.priceAdjustment !== undefined ? Number(data.priceAdjustment) : null,
        data.stockQuantity !== undefined ? Number(data.stockQuantity) : null,
        variantId,
      ]
    );
    const [rows] = await pool.execute('SELECT * FROM product_variants WHERE id = ?', [variantId]);
    return rows[0] || null;
  },

  /**
   * Delete Product Variant
   */
  async deleteProductVariant(variantId) {
    const [result] = await pool.execute('DELETE FROM product_variants WHERE id = ?', [variantId]);
    return result.affectedRows > 0;
  },
};

module.exports = AdminModel;
