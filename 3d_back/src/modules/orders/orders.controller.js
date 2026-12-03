const OrdersService = require('./orders.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const OrdersController = {
  checkout: catchAsync(async (req, res) => {
    const { shippingAddress, couponCode, paymentMethod } = req.body;
    const order = await OrdersService.checkout(req.user.id, {
      shippingAddress,
      couponCode,
      paymentMethod,
    });
    return successResponse(res, order, 'Order created successfully', 201);
  }),

  getMyOrders: catchAsync(async (req, res) => {
    const data = await OrdersService.getUserOrders(req.user.id, req.query);
    return successResponse(res, data.orders, 'Orders retrieved successfully', 200, {
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    });
  }),

  getById: catchAsync(async (req, res) => {
    const isAdmin = req.user.role === 'admin';
    const order = await OrdersService.getOrderById(req.params.id, req.user.id, isAdmin);
    return successResponse(res, order, 'Order details retrieved successfully');
  }),

  updateStatus: catchAsync(async (req, res) => {
    const { orderStatus, paymentStatus } = req.body;
    const order = await OrdersService.updateOrderStatus(req.params.id, orderStatus, paymentStatus);
    return successResponse(res, order, 'Order status updated successfully');
  }),

  getAllOrders: catchAsync(async (req, res) => {
    const data = await OrdersService.getAllOrders(req.query);
    return successResponse(res, data.orders, 'All orders retrieved successfully', 200, {
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    });
  }),
};

module.exports = OrdersController;
