const CartModel = require('./cart.model');
const ProductsModel = require('../products/products.model');
const { AppError } = require('../../middleware/error.middleware');

const CartService = {
  async getCart(userId) {
    const items = await CartModel.getUserCartItems(userId);

    let subtotal = 0;
    let totalItems = 0;

    const validatedItems = items.map((item) => {
      const price = parseFloat(item.price);
      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;
      totalItems += item.quantity;

      const availableStock = item.variant_id ? item.variant_stock : item.product_stock;

      return {
        ...item,
        price,
        itemSubtotal,
        isOutOfStock: availableStock < item.quantity,
        availableStock,
      };
    });

    return {
      items: validatedItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      totalItems,
      itemCount: validatedItems.length,
    };
  },

  async addToCart(userId, { productId, variantId, quantity = 1 }) {
    const product = await ProductsModel.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    let availableStock = product.stock_quantity;
    if (variantId) {
      const variant = product.variants.find((v) => v.id === Number(variantId));
      if (!variant) {
        throw new AppError('Selected variant not found for this product.', 404);
      }
      availableStock = variant.stock_quantity;
    }

    const existingItem = await CartModel.findCartItem(userId, productId, variantId || null);
    const targetQuantity = existingItem ? existingItem.quantity + quantity : quantity;

    if (availableStock < targetQuantity) {
      throw new AppError(
        `Insufficient stock. Requested: ${targetQuantity}, Available: ${availableStock}`,
        400
      );
    }

    if (existingItem) {
      await CartModel.updateQuantity(existingItem.id, userId, targetQuantity);
    } else {
      await CartModel.addItem(userId, productId, variantId || null, quantity);
    }

    return this.getCart(userId);
  },

  async updateQuantity(userId, cartItemId, quantity) {
    if (quantity <= 0) {
      await CartModel.removeItem(cartItemId, userId);
      return this.getCart(userId);
    }

    const cartItem = await CartModel.findById(cartItemId, userId);
    if (!cartItem) {
      throw new AppError('Cart item not found.', 404);
    }

    const product = await ProductsModel.findById(cartItem.product_id);
    let availableStock = product.stock_quantity;
    if (cartItem.variant_id) {
      const variant = product.variants.find((v) => v.id === cartItem.variant_id);
      if (variant) {
        availableStock = variant.stock_quantity;
      }
    }

    if (availableStock < quantity) {
      throw new AppError(`Only ${availableStock} items available in stock.`, 400);
    }

    await CartModel.updateQuantity(cartItemId, userId, quantity);
    return this.getCart(userId);
  },

  async removeItem(userId, cartItemId) {
    const cartItem = await CartModel.findById(cartItemId, userId);
    if (!cartItem) {
      throw new AppError('Cart item not found.', 404);
    }
    await CartModel.removeItem(cartItemId, userId);
    return this.getCart(userId);
  },

  async clearCart(userId) {
    await CartModel.clearUserCart(userId);
    return { items: [], subtotal: 0, totalItems: 0, itemCount: 0 };
  },
};

module.exports = CartService;
