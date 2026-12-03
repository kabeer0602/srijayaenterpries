const { pool } = require('../../config/db');

const PaymentsModel = {
  async createPaymentRecord({
    orderId,
    razorpayOrderId,
    amount,
    currency = 'INR',
    status = 'created',
  }) {
    const [result] = await pool.execute(
      `INSERT INTO payments (order_id, razorpay_order_id, amount, currency, status)
       VALUES (?, ?, ?, ?, ?)`,
      [orderId, razorpayOrderId, amount, currency, status]
    );
    return result.insertId;
  },

  async findByRazorpayOrderId(razorpayOrderId) {
    const [rows] = await pool.execute(
      'SELECT * FROM payments WHERE razorpay_order_id = ? LIMIT 1',
      [razorpayOrderId]
    );
    return rows[0] || null;
  },

  async findByOrderId(orderId) {
    const [rows] = await pool.execute(
      'SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1',
      [orderId]
    );
    return rows[0] || null;
  },

  async updatePaymentVerification({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    status = 'captured',
    method = 'razorpay',
    rawResponse = null,
  }) {
    await pool.execute(
      `UPDATE payments SET
        razorpay_payment_id = ?,
        razorpay_signature = ?,
        status = ?,
        method = ?,
        raw_response = ?
       WHERE razorpay_order_id = ?`,
      [
        razorpayPaymentId,
        razorpaySignature,
        status,
        method,
        rawResponse ? JSON.stringify(rawResponse) : null,
        razorpayOrderId,
      ]
    );
    return this.findByRazorpayOrderId(razorpayOrderId);
  },

  async updatePaymentStatusByPaymentId(razorpayPaymentId, status, rawResponse = null) {
    await pool.execute(
      'UPDATE payments SET status = ?, raw_response = COALESCE(?, raw_response) WHERE razorpay_payment_id = ?',
      [status, rawResponse ? JSON.stringify(rawResponse) : null, razorpayPaymentId]
    );
  },
};

module.exports = PaymentsModel;
