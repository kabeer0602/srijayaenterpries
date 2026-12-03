const WishlistModel = require('./wishlist.model');
const ProductsModel = require('../products/products.model');
const { AppError } = require('../../middleware/error.middleware');

const WishlistService = {
  async getWishlist(userId) {
    const items = await WishlistModel.getUserWishlist(userId);
    return {
      items,
      count: items.length,
    };
  },

  async addToWishlist(userId, productId) {
    const product = await ProductsModel.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    await WishlistModel.add(userId, productId);
    return this.getWishlist(userId);
  },

  async removeFromWishlist(userId, productId) {
    await WishlistModel.remove(userId, productId);
    return this.getWishlist(userId);
  },
};

module.exports = WishlistService;
