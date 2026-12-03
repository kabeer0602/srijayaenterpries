const express = require('express');
const TrackingController = require('./tracking.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

// Public live tracking by tracking number (e.g. DHL-XXXXXXXX)
router.get('/live/:trackingNumber', TrackingController.getByTrackingNumber);

// Protected tracking by order ID
router.get('/:orderId', authenticate, TrackingController.getByOrderId);

// Admin or carrier webhook checkpoint update
router.post(
  '/checkpoint',
  authenticate,
  authorize('admin'),
  validate({
    body: {
      orderId: { required: true },
      status: { required: true },
      location: { required: true },
    },
  }),
  TrackingController.addCheckpoint
);

module.exports = router;
