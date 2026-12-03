const { pool } = require('../../config/db');
const OrdersModel = require('./orders.model');
const CouponsService = require('../coupons/coupons.service');
const { AppError } = require('../../middleware/error.middleware');

function generateOrderId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomStr = '';
  for (let i = 0; i < 6; i++) {
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `KLB-${randomStr}`;
}

function generateTrackingNumber() {
  const num = Math.floor(1000000000 + Math.random() * 9000000000);
  return `DHL-${num}`;
}

const OrdersService = {
  /**
   * Atomic Checkout Transaction
   */
  async checkout(userId, { shippingAddress, couponCode, paymentMethod = 'razorpay' }) {
    if (!shippingAddress) {
      throw new AppError('Shipping address is required for checkout.', 400);
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Fetch user's cart items with row-level locks on products & variants
      const [cartItems] = await connection.execute(
        `SELECT
          c.id AS cart_item_id, c.product_id, c.variant_id, c.quantity,
          p.title, p.price, p.stock_quantity AS product_stock,
          v.size AS variant_size, v.color AS variant_color, v.stock_quantity AS variant_stock
         FROM cart_items c
         JOIN products p ON c.product_id = p.id
         LEFT JOIN product_variants v ON c.variant_id = v.id
         WHERE c.user_id = ?
         FOR UPDATE`,
        [userId]
      );

      if (!cartItems || cartItems.length === 0) {
        throw new AppError('Your cart is empty. Please add items before checking out.', 400);
      }

      // 2. Validate stock and compute subtotal
      let subtotal = 0;
      for (const item of cartItems) {
        const itemPrice = parseFloat(item.price);
        subtotal += itemPrice * item.quantity;

        // Check variant stock if applicable
        if (item.variant_id) {
          if (item.variant_stock < item.quantity) {
            throw new AppError(
              `Item "${item.title}" (${item.variant_size} / ${item.variant_color}) has insufficient stock (${item.variant_stock} left).`,
              400
            );
          }
        } else {
          if (item.product_stock < item.quantity) {
            throw new AppError(
              `Item "${item.title}" has insufficient stock (${item.product_stock} left).`,
              400
            );
          }
        }
      }

      // 3. Validate and apply coupon if provided
      let discountAmount = 0.0;
      let validCoupon = null;
      if (couponCode) {
        try {
          validCoupon = await CouponsService.applyCoupon(couponCode, subtotal);
          discountAmount = validCoupon.discountAmount;
        } catch (err) {
          throw new AppError(`Coupon error: ${err.message}`, 400);
        }
      }

      // 4. Calculate Shipping (Complimentary above 15,000 INR, else 1,200 INR luxury courier)
      const shippingFee = subtotal >= 15000 ? 0.0 : 1200.0;
      const totalAmount = parseFloat((subtotal - discountAmount + shippingFee).toFixed(2));
      const orderId = generateOrderId();

      // 5. Deduct inventory (variants & products)
      for (const item of cartItems) {
        if (item.variant_id) {
          await connection.execute(
            'UPDATE product_variants SET stock_quantity = stock_quantity - ? WHERE id = ?',
            [item.quantity, item.variant_id]
          );
        }
        await connection.execute(
          'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }

      // 6. Insert Order
      await connection.execute(
        `INSERT INTO orders (
          id, user_id, subtotal, discount_amount, coupon_code,
          shipping_fee, total_amount, payment_status, order_status,
          payment_method, shipping_address_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          userId,
          subtotal.toFixed(2),
          discountAmount.toFixed(2),
          validCoupon ? validCoupon.code : null,
          shippingFee.toFixed(2),
          totalAmount.toFixed(2),
          paymentMethod === 'cod' ? 'pending' : 'pending',
          'processing',
          paymentMethod,
          JSON.stringify(shippingAddress),
        ]
      );

      // 7. Insert Order Items
      for (const item of cartItems) {
        const itemTotal = parseFloat((parseFloat(item.price) * item.quantity).toFixed(2));
        await connection.execute(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, title, size, color, price, quantity, total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product_id,
            item.variant_id || null,
            item.title,
            item.variant_size || null,
            item.variant_color || null,
            item.price,
            item.quantity,
            itemTotal,
          ]
        );
      }

      // 8. Create Order Tracking record
      const trackingNumber = generateTrackingNumber();
      const estDelivery = new Date();
      estDelivery.setDate(estDelivery.getDate() + 3); // 3 business days for DHL Air

      const initialCheckpoints = [
        {
          status: 'Order Placed',
          location: 'KLUB Atelier Flagship, Mumbai',
          timestamp: new Date().toISOString(),
          description: 'Order details verified and atelier crafting initiated.',
        },
      ];

      await connection.execute(
        `INSERT INTO order_tracking (
          order_id, tracking_number, carrier, status, current_location, estimated_delivery, checkpoint_history_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          trackingNumber,
          'DHL Express Air',
          'Order Placed',
          'Mumbai Atelier Hub',
          estDelivery.toISOString().slice(0, 19).replace('T', ' '),
          JSON.stringify(initialCheckpoints),
        ]
      );

      // 9. Increment coupon usage if used
      if (validCoupon) {
        await connection.execute(
          'UPDATE coupons SET used_count = used_count + 1 WHERE code = ?',
          [validCoupon.code]
        );
      }

      // 10. Clear user's cart
      await connection.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);

      // Commit the atomic checkout transaction
      await connection.commit();

      // Return complete order details
      return OrdersModel.findById(orderId, userId);
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  async getUserOrders(userId, query) {
    const limit = Math.max(1, Math.min(50, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;

    const result = await OrdersModel.getUserOrders(userId, { limit, offset });
    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  },

  async getOrderById(orderId, userId = null, isAdmin = false) {
    const order = await OrdersModel.findById(orderId, isAdmin ? null : userId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }
    return order;
  },

  async updateOrderStatus(orderId, orderStatus, paymentStatus) {
    const existing = await OrdersModel.findById(orderId);
    if (!existing) {
      throw new AppError('Order not found.', 404);
    }
    return OrdersModel.updateOrderStatus(orderId, orderStatus, paymentStatus);
  },

  async getAllOrders(query) {
    const limit = Math.max(1, Math.min(50, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;

    const result = await OrdersModel.getAllOrders({
      limit,
      offset,
      status: query.status || null,
    });

    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  },
};

module.exports = OrdersService;
