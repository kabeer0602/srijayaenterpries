const { pool } = require('../../config/db');

const TrackingModel = {
  async findByOrderId(orderId) {
    const [rows] = await pool.execute(
      'SELECT * FROM order_tracking WHERE order_id = ? LIMIT 1',
      [orderId]
    );
    return rows[0] || null;
  },

  async findByTrackingNumber(trackingNumber) {
    const [rows] = await pool.execute(
      'SELECT * FROM order_tracking WHERE tracking_number = ? LIMIT 1',
      [trackingNumber.trim()]
    );
    return rows[0] || null;
  },

  async addCheckpoint(orderId, { status, location, description, estimatedDelivery = null }) {
    const tracking = await this.findByOrderId(orderId);
    if (!tracking) return null;

    let history = [];
    if (tracking.checkpoint_history_json) {
      try {
        history = typeof tracking.checkpoint_history_json === 'string'
          ? JSON.parse(tracking.checkpoint_history_json)
          : tracking.checkpoint_history_json;
      } catch (e) {
        history = [];
      }
    }

    const newCheckpoint = {
      status,
      location,
      description,
      timestamp: new Date().toISOString(),
    };

    history.push(newCheckpoint);

    let sql = `
      UPDATE order_tracking SET
        status = ?,
        current_location = ?,
        checkpoint_history_json = ?
    `;
    const params = [status, location, JSON.stringify(history)];

    if (estimatedDelivery) {
      sql += ', estimated_delivery = ?';
      params.push(estimatedDelivery);
    }

    sql += ' WHERE order_id = ?';
    params.push(orderId);

    await pool.execute(sql, params);

    // Also update order status if delivered
    if (status.toLowerCase() === 'delivered') {
      await pool.execute("UPDATE orders SET order_status = 'delivered' WHERE id = ?", [orderId]);
    } else if (status.toLowerCase() === 'out for delivery' || status.toLowerCase() === 'in transit') {
      await pool.execute("UPDATE orders SET order_status = 'shipped' WHERE id = ?", [orderId]);
    }

    return this.findByOrderId(orderId);
  },
};

module.exports = TrackingModel;
