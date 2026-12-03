const WishlistService = require('./wishlist.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const WishlistController = {
  getWishlist: catchAsync(async (req, res) => {
    const data = await WishlistService.getWishlist(req.user.id);
    return successResponse(res, data, 'Wishlist retrieved successfully');
  }),

  addToWishlist: catchAsync(async (req, res) => {
    const { productId } = req.body;
    const data = await WishlistService.addToWishlist(req.user.id, Number(productId));
    return successResponse(res, data, 'Product added to wishlist successfully', 201);
  }),

  removeFromWishlist: catchAsync(async (req, res) => {
    const data = await WishlistService.removeFromWishlist(req.user.id, Number(req.params.productId));
    return successResponse(res, data, 'Product removed from wishlist successfully');
  }),
};

module.exports = WishlistController;
