const { pool } = require('../../config/db');

const OrdersModel = {
  async findById(orderId, userId = null) {
    let sql = 'SELECT * FROM orders WHERE id = ?';
    const params = [orderId];

    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    }

    const [orders] = await pool.execute(sql, params);
    if (!orders || orders.length === 0) return null;

    const order = orders[0];

    // Parse shipping address JSON if string
    if (typeof order.shipping_address_json === 'string') {
      try {
        order.shipping_address_json = JSON.parse(order.shipping_address_json);
      } catch (e) {}
    }

    // Fetch order items
    const [items] = await pool.execute(
      `SELECT oi.*,
        (
          SELECT image_url FROM product_images
          WHERE product_id = oi.product_id
          ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
        ) AS thumbnail_url
       FROM order_items oi
       WHERE oi.order_id = ?`,
      [orderId]
    );

    // Fetch payment status
    const [payments] = await pool.execute(
      'SELECT id, razorpay_order_id, razorpay_payment_id, amount, status, method, created_at FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1',
      [orderId]
    );

    // Fetch tracking
    const [tracking] = await pool.execute(
      'SELECT tracking_number, carrier, status, current_location, estimated_delivery, checkpoint_history_json FROM order_tracking WHERE order_id = ? LIMIT 1',
      [orderId]
    );

    let trackingInfo = tracking[0] || null;
    if (trackingInfo && typeof trackingInfo.checkpoint_history_json === 'string') {
      try {
        trackingInfo.checkpoint_history_json = JSON.parse(trackingInfo.checkpoint_history_json);
      } catch (e) {}
    }

    return {
      ...order,
      items,
      payment: payments[0] || null,
      tracking: trackingInfo,
    };
  },

  async getUserOrders(userId, { limit = 20, offset = 0 } = {}) {
    const [orders] = await pool.query(
      `SELECT id, user_id, subtotal, discount_amount, coupon_code, shipping_fee,
              total_amount, payment_status, order_status, payment_method, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, Number(limit), Number(offset)]
    );

    const [count] = await pool.execute(
      'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
      [userId]
    );

    // Attach item summary for each order
    for (const ord of orders) {
      const [items] = await pool.execute(
        `SELECT oi.id, oi.title, oi.size, oi.color, oi.quantity, oi.price,
          (
            SELECT image_url FROM product_images
            WHERE product_id = oi.product_id
            ORDER BY is_thumbnail DESC, sort_order ASC LIMIT 1
          ) AS thumbnail_url
         FROM order_items oi WHERE oi.order_id = ?`,
        [ord.id]
      );
      ord.items = items;
    }

    return {
      orders,
      total: count[0].total,
    };
  },

  async updateOrderStatus(orderId, orderStatus, paymentStatus = null) {
    let sql = 'UPDATE orders SET order_status = ?';
    const params = [orderStatus];

    if (paymentStatus) {
      sql += ', payment_status = ?';
      params.push(paymentStatus);
    }

    sql += ' WHERE id = ?';
    params.push(orderId);

    await pool.execute(sql, params);
    return this.findById(orderId);
  },

  async getAllOrders({ limit = 20, offset = 0, status = null }) {
    let sql = 'SELECT * FROM orders';
    const params = [];

    if (status) {
      sql += ' WHERE order_status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [orders] = await pool.query(sql, params);
    const [count] = await pool.execute(
      `SELECT COUNT(*) as total FROM orders ${status ? 'WHERE order_status = ?' : ''}`,
      status ? [status] : []
    );

    return {
      orders,
      total: count[0].total,
    };
  },
};

module.exports = OrdersModel;
