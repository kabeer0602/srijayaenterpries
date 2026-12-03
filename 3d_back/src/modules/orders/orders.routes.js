const express = require('express');
const OrdersController = require('./orders.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate);

// Customer endpoints
router.post(
  '/checkout',
  validate({
    body: {
      shippingAddress: { required: true },
    },
  }),
  OrdersController.checkout
);

router.get('/my-orders', OrdersController.getMyOrders);
router.get('/:id', OrdersController.getById);

// Admin-only order management
router.get('/', authorize('admin'), OrdersController.getAllOrders);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate({
    body: {
      orderStatus: {
        required: true,
        enum: ['processing', 'packed', 'shipped', 'delivered', 'cancelled'],
      },
    },
  }),
  OrdersController.updateStatus
);

module.exports = router;
