const PaymentsService = require('./payments.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const PaymentsController = {
  createRazorpayOrder: catchAsync(async (req, res) => {
    const { orderId } = req.body;
    const paymentData = await PaymentsService.createRazorpayOrder(orderId, req.user.id);
    return successResponse(res, paymentData, 'Razorpay order created successfully', 201);
  }),

  verifyPayment: catchAsync(async (req, res) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const verification = await PaymentsService.verifyPayment({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    return successResponse(res, verification, 'Payment verified and captured successfully');
  }),

  handleWebhook: catchAsync(async (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);
    await PaymentsService.handleWebhook(rawBody, signature, req.body);
    return res.status(200).json({ status: 'ok' });
  }),
};

module.exports = PaymentsController;
