const UsersService = require('./users.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const UsersController = {
  getProfile: catchAsync(async (req, res) => {
    const profile = await UsersService.getProfile(req.user.id);
    return successResponse(res, profile, 'Profile retrieved successfully');
  }),

  updateProfile: catchAsync(async (req, res) => {
    const updated = await UsersService.updateProfile(req.user.id, req.body);
    return successResponse(res, updated, 'Profile updated successfully');
  }),

  getAllUsers: catchAsync(async (req, res) => {
    const data = await UsersService.getAllUsers(req.query);
    return successResponse(res, data.users, 'Users list retrieved successfully', 200, {
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    });
  }),

  // Addresses
  getUserAddresses: catchAsync(async (req, res) => {
    const addresses = await UsersService.getUserAddresses(req.user.id);
    return successResponse(res, addresses, 'Addresses retrieved successfully');
  }),

  addAddress: catchAsync(async (req, res) => {
    const address = await UsersService.addAddress(req.user.id, req.body);
    return successResponse(res, address, 'Address added successfully', 201);
  }),

  updateAddress: catchAsync(async (req, res) => {
    const address = await UsersService.updateAddress(req.params.id, req.user.id, req.body);
    return successResponse(res, address, 'Address updated successfully');
  }),

  deleteAddress: catchAsync(async (req, res) => {
    const result = await UsersService.deleteAddress(req.params.id, req.user.id);
    return successResponse(res, result, 'Address deleted successfully');
  }),
};

module.exports = UsersController;
