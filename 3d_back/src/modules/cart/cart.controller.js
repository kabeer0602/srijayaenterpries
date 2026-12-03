const CartService = require('./cart.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const CartController = {
  getCart: catchAsync(async (req, res) => {
    const cart = await CartService.getCart(req.user.id);
    return successResponse(res, cart, 'Cart retrieved successfully');
  }),

  addToCart: catchAsync(async (req, res) => {
    const { productId, variantId, quantity } = req.body;
    const cart = await CartService.addToCart(req.user.id, {
      productId: Number(productId),
      variantId: variantId ? Number(variantId) : null,
      quantity: Number(quantity) || 1,
    });
    return successResponse(res, cart, 'Item added to cart successfully', 201);
  }),

  updateQuantity: catchAsync(async (req, res) => {
    const { quantity } = req.body;
    const cart = await CartService.updateQuantity(req.user.id, req.params.id, Number(quantity));
    return successResponse(res, cart, 'Cart item updated successfully');
  }),

  removeItem: catchAsync(async (req, res) => {
    const cart = await CartService.removeItem(req.user.id, req.params.id);
    return successResponse(res, cart, 'Cart item removed successfully');
  }),

  clearCart: catchAsync(async (req, res) => {
    const cart = await CartService.clearCart(req.user.id);
    return successResponse(res, cart, 'Cart cleared successfully');
  }),
};

module.exports = CartController;
