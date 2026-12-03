const UsersModel = require('./users.model');
const { AppError } = require('../../middleware/error.middleware');

const UsersService = {
  async getProfile(userId) {
    const profile = await UsersModel.getProfile(userId);
    if (!profile) {
      throw new AppError('User not found.', 404);
    }
    return profile;
  },

  async updateProfile(userId, data) {
    return UsersModel.updateProfile(userId, data);
  },

  async getAllUsers(query) {
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;

    const result = await UsersModel.getAllUsers({
      limit,
      offset,
      role: query.role || null,
    });

    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  },

  // Addresses
  async getUserAddresses(userId) {
    return UsersModel.getUserAddresses(userId);
  },

  async addAddress(userId, addressData) {
    const addressId = await UsersModel.createAddress(userId, addressData);
    return UsersModel.getAddressById(addressId, userId);
  },

  async updateAddress(addressId, userId, addressData) {
    const existing = await UsersModel.getAddressById(addressId, userId);
    if (!existing) {
      throw new AppError('Address not found.', 404);
    }
    return UsersModel.updateAddress(addressId, userId, addressData);
  },

  async deleteAddress(addressId, userId) {
    const existing = await UsersModel.getAddressById(addressId, userId);
    if (!existing) {
      throw new AppError('Address not found.', 404);
    }
    await UsersModel.deleteAddress(addressId, userId);
    return { id: addressId, deleted: true };
  },
};

module.exports = UsersService;
