const TrackingModel = require('./tracking.model');
const OrdersModel = require('../orders/orders.model');
const { AppError } = require('../../middleware/error.middleware');

const TrackingService = {
  async getTrackingByOrderId(orderId, userId = null, isAdmin = false) {
    // If not admin, verify ownership
    if (!isAdmin && userId) {
      const order = await OrdersModel.findById(orderId, userId);
      if (!order) {
        throw new AppError('Order not found or unauthorized.', 404);
      }
    }

    const tracking = await TrackingModel.findByOrderId(orderId);
    if (!tracking) {
      throw new AppError('Tracking information not yet created for this order.', 404);
    }

    if (typeof tracking.checkpoint_history_json === 'string') {
      try {
        tracking.checkpoint_history_json = JSON.parse(tracking.checkpoint_history_json);
      } catch (e) {}
    }

    return tracking;
  },

  async getTrackingByTrackingNumber(trackingNumber) {
    const tracking = await TrackingModel.findByTrackingNumber(trackingNumber);
    if (!tracking) {
      throw new AppError('Tracking number not found.', 404);
    }

    if (typeof tracking.checkpoint_history_json === 'string') {
      try {
        tracking.checkpoint_history_json = JSON.parse(tracking.checkpoint_history_json);
      } catch (e) {}
    }

    return tracking;
  },

  async addCheckpoint(orderId, checkpointData) {
    const tracking = await TrackingModel.findByOrderId(orderId);
    if (!tracking) {
      throw new AppError('Order tracking record not found.', 404);
    }

    const updated = await TrackingModel.addCheckpoint(orderId, checkpointData);
    if (typeof updated.checkpoint_history_json === 'string') {
      try {
        updated.checkpoint_history_json = JSON.parse(updated.checkpoint_history_json);
      } catch (e) {}
    }

    return updated;
  },
};

module.exports = TrackingService;
