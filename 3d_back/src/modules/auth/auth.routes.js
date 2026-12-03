const express = require('express');
const AuthController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

// Public: Register (Only name, email, and password required - No phone required)
router.post(
  '/register',
  validate({
    body: {
      name: { required: true, minLength: 2 },
      email: { required: true, type: 'email' },
      password: { required: true, minLength: 6 },
    },
  }),
  AuthController.register
);

// Public: Login
router.post(
  '/login',
  validate({
    body: {
      email: { required: true, type: 'email' },
      password: { required: true },
    },
  }),
  AuthController.login
);

// Public: Google OAuth Login / Register
router.post('/google', AuthController.googleLogin);

// Protected: Get current user profile
router.get('/me', authenticate, AuthController.getMe);

module.exports = router;
