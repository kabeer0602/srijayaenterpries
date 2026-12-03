const AdminModel = require('./admin.model');
const { AppError } = require('../../middleware/error.middleware');

const AdminService = {
  async getDashboard() {
    return AdminModel.getDashboardStats();
  },

  async getLowStock(threshold) {
    return AdminModel.getLowStockInventory(threshold || 5);
  },

  async updateStock({ type, id, quantity }) {
    if (quantity === undefined || isNaN(Number(quantity)) || Number(quantity) < 0) {
      throw new AppError('Valid non-negative stock quantity is required.', 400);
    }

    if (type === 'variant') {
      const updated = await AdminModel.updateVariantStock(id, Number(quantity));
      if (!updated) throw new AppError('Variant not found.', 404);
      return updated;
    } else {
      const updated = await AdminModel.updateProductStock(id, Number(quantity));
      if (!updated) throw new AppError('Product not found.', 404);
      return updated;
    }
  },

  async getCustomers(query) {
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;

    const result = await AdminModel.getCustomersList({
      limit,
      offset,
      search: query.search || '',
      role: query.role || '',
    });

    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  },

  async getCustomerDetails(customerId) {
    const data = await AdminModel.getCustomerDetails(customerId);
    if (!data) {
      throw new AppError('Customer not found.', 404);
    }
    return data;
  },

  async updateCustomerRole(customerId, newRole) {
    const validRoles = ['customer', 'vip', 'admin'];
    if (!validRoles.includes(newRole)) {
      throw new AppError(`Invalid role. Must be one of: ${validRoles.join(', ')}`, 400);
    }

    const updated = await AdminModel.updateUserRole(customerId, newRole);
    if (!updated) {
      throw new AppError('Customer not found.', 404);
    }
    return updated;
  },

  async deleteCustomer(customerId) {
    const data = await AdminModel.getCustomerDetails(customerId);
    if (!data) {
      throw new AppError('Customer not found.', 404);
    }
    await AdminModel.deleteCustomer(customerId);
    return { id: customerId, deleted: true };
  },

  async addProductImage(productId, imageData) {
    if (!imageData.imageUrl) {
      throw new AppError('imageUrl is required.', 400);
    }
    return AdminModel.addProductImage(productId, imageData);
  },

  async addMultipleProductImages(productId, images) {
    if (!images || images.length === 0) {
      throw new AppError('Images array cannot be empty.', 400);
    }
    return AdminModel.addMultipleProductImages(productId, images);
  },

  async deleteProductImage(imageId) {
    const deleted = await AdminModel.deleteProductImage(imageId);
    if (!deleted) {
      throw new AppError('Image not found or already deleted.', 404);
    }
    return { id: imageId, deleted: true };
  },

  async addProductVariant(productId, variantData) {
    if (!variantData.size || !variantData.color) {
      throw new AppError('size and color are required for product variant.', 400);
    }
    return AdminModel.addProductVariant(productId, variantData);
  },

  async updateProductVariant(variantId, variantData) {
    const updated = await AdminModel.updateProductVariant(variantId, variantData);
    if (!updated) {
      throw new AppError('Variant not found.', 404);
    }
    return updated;
  },

  async deleteProductVariant(variantId) {
    const deleted = await AdminModel.deleteProductVariant(variantId);
    if (!deleted) {
      throw new AppError('Variant not found or already deleted.', 404);
    }
    return { id: variantId, deleted: true };
  },
};

module.exports = AdminService;
