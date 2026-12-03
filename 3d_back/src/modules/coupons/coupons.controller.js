const CouponsService = require('./coupons.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const CouponsController = {
  applyCoupon: catchAsync(async (req, res) => {
    const { code, subtotal } = req.body;
    const result = await CouponsService.applyCoupon(code, Number(subtotal) || 0);
    return successResponse(res, result, 'Coupon applied successfully');
  }),

  getAll: catchAsync(async (req, res) => {
    const isAdmin = req.user && req.user.role === 'admin';
    const coupons = await CouponsService.getAllCoupons(isAdmin);
    return successResponse(res, coupons, 'Coupons retrieved successfully');
  }),

  create: catchAsync(async (req, res) => {
    const coupon = await CouponsService.createCoupon(req.body);
    return successResponse(res, coupon, 'Coupon created successfully', 201);
  }),

  update: catchAsync(async (req, res) => {
    const coupon = await CouponsService.updateCoupon(req.params.id, req.body);
    return successResponse(res, coupon, 'Coupon updated successfully');
  }),

  delete: catchAsync(async (req, res) => {
    const result = await CouponsService.deleteCoupon(req.params.id);
    return successResponse(res, result, 'Coupon deleted successfully');
  }),
};

module.exports = CouponsController;
