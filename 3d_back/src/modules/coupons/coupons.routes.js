const express = require('express');
const CouponsController = require('./coupons.controller');
const { authenticate, authorize, optionalAuth } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

// Apply coupon (Authenticated)
router.post(
  '/apply',
  authenticate,
  validate({
    body: {
      code: { required: true },
      subtotal: { required: true, type: 'number', min: 0 },
    },
  }),
  CouponsController.applyCoupon
);

// List active coupons (optional auth to see unlisted/all for admin)
router.get('/', optionalAuth, CouponsController.getAll);

// Admin management
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validate({
    body: {
      code: { required: true },
      discountType: { required: true, enum: ['percentage', 'fixed'] },
      discountValue: { required: true, type: 'number', min: 0 },
    },
  }),
  CouponsController.create
);

router.put('/:id', authenticate, authorize('admin'), CouponsController.update);
router.delete('/:id', authenticate, authorize('admin'), CouponsController.delete);


module.exports = router;
