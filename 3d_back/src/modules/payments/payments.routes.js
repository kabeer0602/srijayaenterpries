const express = require('express');
const PaymentsController = require('./payments.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

// Webhook endpoint (Public, signed by Razorpay)
router.post('/razorpay/webhook', PaymentsController.handleWebhook);

// Protected routes
router.post(
  '/razorpay/create-order',
  authenticate,
  validate({
    body: {
      orderId: { required: true },
    },
  }),
  PaymentsController.createRazorpayOrder
);

router.post(
  '/razorpay/verify',
  authenticate,
  validate({
    body: {
      razorpayOrderId: { required: true },
      razorpayPaymentId: { required: true },
      razorpaySignature: { required: true },
    },
  }),
  PaymentsController.verifyPayment
);

module.exports = router;
