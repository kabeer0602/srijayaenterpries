const express = require('express');
const UsersController = require('./users.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

// User profile routes (all require authentication)
router.use(authenticate);

router.get('/profile', UsersController.getProfile);
router.put('/profile', UsersController.updateProfile);

// Address routes
router.get('/addresses', UsersController.getUserAddresses);
router.post(
  '/addresses',
  validate({
    body: {
      firstName: { required: true },
      lastName: { required: true },
      streetAddress: { required: true },
      city: { required: true },
      state: { required: true },
      postalCode: { required: true },
    },
  }),
  UsersController.addAddress
);
router.put('/addresses/:id', UsersController.updateAddress);
router.delete('/addresses/:id', UsersController.deleteAddress);

// Admin-only user directory route
router.get('/', authorize('admin'), UsersController.getAllUsers);

module.exports = router;
