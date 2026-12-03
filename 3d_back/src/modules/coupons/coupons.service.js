const CouponsModel = require('./coupons.model');
const { AppError } = require('../../middleware/error.middleware');

const CouponsService = {
  /**
   * Validate and compute coupon discount
   * @param {string} code
   * @param {number} subtotal
   */
  async applyCoupon(code, subtotal) {
    if (!code) {
      throw new AppError('Coupon code is required.', 400);
    }

    const coupon = await CouponsModel.findByCode(code);
    if (!coupon) {
      throw new AppError('Invalid coupon code.', 404);
    }

    if (!coupon.is_active) {
      throw new AppError('This coupon is no longer active.', 400);
    }

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      throw new AppError('This coupon has expired.', 400);
    }

    if (coupon.used_count >= coupon.max_uses) {
      throw new AppError('This coupon has reached its maximum usage limit.', 400);
    }

    const minOrder = parseFloat(coupon.min_order_amount);
    if (subtotal < minOrder) {
      throw new AppError(
        `Minimum cart total of ₹${minOrder.toLocaleString('en-IN')} required to apply this coupon.`,
        400
      );
    }

    let discountAmount = 0;
    const discountVal = parseFloat(coupon.discount_value);

    if (coupon.discount_type === 'percentage') {
      discountAmount = (subtotal * discountVal) / 100;
      if (coupon.max_discount && discountAmount > parseFloat(coupon.max_discount)) {
        discountAmount = parseFloat(coupon.max_discount);
      }
    } else if (coupon.discount_type === 'fixed') {
      discountAmount = Math.min(discountVal, subtotal);
    }

    discountAmount = parseFloat(discountAmount.toFixed(2));
    const newTotal = parseFloat((subtotal - discountAmount).toFixed(2));

    return {
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: discountVal,
      discountAmount,
      subtotal,
      newTotal,
    };
  },

  async getAllCoupons(isAdmin = false) {
    return CouponsModel.getAllCoupons({ onlyActive: !isAdmin });
  },

  async createCoupon(data) {
    const existing = await CouponsModel.findByCode(data.code);
    if (existing) {
      throw new AppError(`Coupon '${data.code.toUpperCase()}' already exists.`, 409);
    }

    const id = await CouponsModel.create({
      code: data.code,
      discountType: data.discountType || data.discount_type,
      discountValue: data.discountValue || data.discount_value,
      minOrderAmount: data.minOrderAmount || data.min_order_amount || 0,
      maxDiscount: data.maxDiscount || data.max_discount || null,
      maxUses: data.maxUses || data.max_uses || 1000,
      expiresAt: data.expiresAt || data.expires_at || null,
      isActive: data.isActive ?? data.is_active ?? true,
    });

    return CouponsModel.findById(id);
  },

  async updateCoupon(id, data) {
    const existing = await CouponsModel.findById(id);
    if (!existing) {
      throw new AppError('Coupon not found.', 404);
    }
    return CouponsModel.update(id, data);
  },

  async deleteCoupon(id) {
    const existing = await CouponsModel.findById(id);
    if (!existing) {
      throw new AppError('Coupon not found.', 404);
    }
    await CouponsModel.delete(id);
    return { id, deleted: true };
  },
};

module.exports = CouponsService;
