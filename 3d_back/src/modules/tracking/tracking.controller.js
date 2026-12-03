const TrackingService = require('./tracking.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const TrackingController = {
  getByOrderId: catchAsync(async (req, res) => {
    const isAdmin = req.user.role === 'admin';
    const tracking = await TrackingService.getTrackingByOrderId(
      req.params.orderId,
      req.user.id,
      isAdmin
    );
    return successResponse(res, tracking, 'Tracking details retrieved successfully');
  }),

  getByTrackingNumber: catchAsync(async (req, res) => {
    const tracking = await TrackingService.getTrackingByTrackingNumber(req.params.trackingNumber);
    return successResponse(res, tracking, 'Live tracking retrieved successfully');
  }),

  addCheckpoint: catchAsync(async (req, res) => {
    const { orderId, status, location, description, estimatedDelivery } = req.body;
    const tracking = await TrackingService.addCheckpoint(orderId, {
      status,
      location,
      description,
      estimatedDelivery,
    });
    return successResponse(res, tracking, 'Checkpoint added successfully', 201);
  }),
};

module.exports = TrackingController;
