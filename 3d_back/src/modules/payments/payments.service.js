const crypto = require('crypto');
const { razorpayInstance, key_secret, webhook_secret } = require('../../config/razorpay');
const PaymentsModel = require('./payments.model');
const OrdersModel = require('../orders/orders.model');
const { AppError } = require('../../middleware/error.middleware');
const logger = require('../../utils/logger');

const PaymentsService = {
  /**
   * Create Razorpay Order
   */
  async createRazorpayOrder(orderId, userId) {
    const order = await OrdersModel.findById(orderId, userId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.payment_status === 'paid') {
      throw new AppError('This order has already been paid for.', 400);
    }

    const amountInPaise = Math.round(parseFloat(order.total_amount) * 100);

    let razorpayOrder;

    try {
      if (razorpayInstance && !process.env.RAZORPAY_KEY_ID?.includes('placeholder')) {
        razorpayOrder = await razorpayInstance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: orderId,
          notes: {
            userId: String(userId),
            orderId: order.id,
          },
        });
      } else {
        // Mock Razorpay Order for development/sandbox without credentials
        logger.warn('Using simulated Razorpay order ID since placeholder keys are active.');
        razorpayOrder = {
          id: `order_mock_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          entity: 'order',
          amount: amountInPaise,
          amount_paid: 0,
          amount_due: amountInPaise,
          currency: 'INR',
          receipt: orderId,
          status: 'created',
          attempts: 0,
          created_at: Math.floor(Date.now() / 1000),
        };
      }
    } catch (error) {
      logger.error('Razorpay Order Creation Failed:', error.message);
      throw new AppError(`Payment gateway error: ${error.message}`, 502);
    }

    // Persist payment record
    await PaymentsModel.createPaymentRecord({
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: order.total_amount,
      currency: 'INR',
      status: 'created',
    });

    return {
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      customer: {
        name: order.shipping_address_json?.firstName
          ? `${order.shipping_address_json.firstName} ${order.shipping_address_json.lastName || ''}`.trim()
          : 'Valued Client',
        contact: order.shipping_address_json?.phone || '',
      },
    };
  },

  /**
   * Verify Razorpay Payment Signature
   */
  async verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new AppError('Payment verification payload is incomplete.', 400);
    }

    const paymentRecord = await PaymentsModel.findByRazorpayOrderId(razorpayOrderId);
    if (!paymentRecord) {
      throw new AppError('No payment record found for this Razorpay order ID.', 404);
    }

    // Is placeholder or mock mode?
    const isMock = razorpayOrderId.startsWith('order_mock_');

    if (!isMock) {
      const generatedSignature = crypto
        .createHmac('sha256', key_secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        // Mark payment record failed
        await PaymentsModel.updatePaymentVerification({
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          status: 'failed',
        });
        throw new AppError('Payment signature verification failed. Untrusted payment.', 400);
      }
    }

    // Signature verified successfully
    await PaymentsModel.updatePaymentVerification({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: 'captured',
      method: 'razorpay',
    });

    // Update order status to paid
    await OrdersModel.updateOrderStatus(paymentRecord.order_id, 'processing', 'paid');

    logger.success(`Payment verified and captured for order ${paymentRecord.order_id}`);

    return {
      verified: true,
      orderId: paymentRecord.order_id,
      paymentId: razorpayPaymentId,
      status: 'paid',
    };
  },

  /**
   * Handle Razorpay Webhook Event
   */
  async handleWebhook(rawBody, signature, eventPayload) {
    if (webhook_secret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhook_secret)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        throw new AppError('Invalid webhook signature.', 400);
      }
    }

    const event = eventPayload.event;
    logger.info(`Processing Razorpay Webhook Event: ${event}`);

    switch (event) {
      case 'payment.captured': {
        const paymentEntity = eventPayload.payload?.payment?.entity;
        if (paymentEntity) {
          const razorpayOrderId = paymentEntity.order_id;
          const razorpayPaymentId = paymentEntity.id;

          const paymentRecord = await PaymentsModel.findByRazorpayOrderId(razorpayOrderId);
          if (paymentRecord) {
            await PaymentsModel.updatePaymentVerification({
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature: 'webhook_verified',
              status: 'captured',
              method: paymentEntity.method,
              rawResponse: paymentEntity,
            });
            await OrdersModel.updateOrderStatus(paymentRecord.order_id, 'processing', 'paid');
          }
        }
        break;
      }

      case 'payment.failed': {
        const paymentEntity = eventPayload.payload?.payment?.entity;
        if (paymentEntity) {
          const razorpayOrderId = paymentEntity.order_id;
          const paymentRecord = await PaymentsModel.findByRazorpayOrderId(razorpayOrderId);
          if (paymentRecord) {
            await PaymentsModel.updatePaymentVerification({
              razorpayOrderId,
              razorpayPaymentId: paymentEntity.id,
              razorpaySignature: 'failed',
              status: 'failed',
              rawResponse: paymentEntity,
            });
            await OrdersModel.updateOrderStatus(paymentRecord.order_id, 'processing', 'failed');
          }
        }
        break;
      }

      case 'refund.processed': {
        const paymentEntity = eventPayload.payload?.payment?.entity;
        if (paymentEntity) {
          await PaymentsModel.updatePaymentStatusByPaymentId(
            paymentEntity.id,
            'refunded',
            paymentEntity
          );
        }
        break;
      }

      default:
        logger.info(`Unhandled webhook event: ${event}`);
    }

    return { received: true };
  },
};

module.exports = PaymentsService;
