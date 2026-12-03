const express = require('express');
const WishlistController = require('./wishlist.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', WishlistController.getWishlist);

router.post(
  '/',
  validate({
    body: {
      productId: { required: true, type: 'number' },
    },
  }),
  WishlistController.addToWishlist
);

router.delete('/:productId', WishlistController.removeFromWishlist);

module.exports = router;
