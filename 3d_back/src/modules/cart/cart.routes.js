const express = require('express');
const CartController = require('./cart.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', CartController.getCart);

router.post(
  '/',
  validate({
    body: {
      productId: { required: true, type: 'number' },
    },
  }),
  CartController.addToCart
);

router.put(
  '/:id',
  validate({
    body: {
      quantity: { required: true, type: 'number', min: 0 },
    },
  }),
  CartController.updateQuantity
);

router.delete('/:id', CartController.removeItem);
router.delete('/', CartController.clearCart);

module.exports = router;
