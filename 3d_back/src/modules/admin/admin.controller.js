const AdminService = require('./admin.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');
const { getFileUrl } = require('../../middleware/upload.middleware');

const AdminController = {
  getDashboard: catchAsync(async (req, res) => {
    const stats = await AdminService.getDashboard();
    return successResponse(res, stats, 'Dashboard metrics retrieved successfully');
  }),

  getLowStock: catchAsync(async (req, res) => {
    const threshold = req.query.threshold ? Number(req.query.threshold) : 5;
    const data = await AdminService.getLowStock(threshold);
    return successResponse(res, data, 'Low stock items retrieved successfully');
  }),

  updateStock: catchAsync(async (req, res) => {
    const { type, id, quantity } = req.body;
    const updated = await AdminService.updateStock({ type, id, quantity });
    return successResponse(res, updated, 'Inventory stock updated successfully');
  }),

  getCustomers: catchAsync(async (req, res) => {
    const data = await AdminService.getCustomers(req.query);
    return successResponse(res, data.customers, 'Customers retrieved successfully', 200, {
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    });
  }),

  getCustomerDetails: catchAsync(async (req, res) => {
    const details = await AdminService.getCustomerDetails(req.params.id);
    return successResponse(res, details, 'Customer profile details retrieved successfully');
  }),

  updateCustomerRole: catchAsync(async (req, res) => {
    const { role } = req.body;
    const updated = await AdminService.updateCustomerRole(req.params.id, role);
    return successResponse(res, updated, `Customer role updated to ${role}`);
  }),

  deleteCustomer: catchAsync(async (req, res) => {
    const result = await AdminService.deleteCustomer(req.params.id);
    return successResponse(res, result, 'Customer account deleted successfully');
  }),

  addProductImage: catchAsync(async (req, res) => {
    let imageUrl = req.body.imageUrl || req.body.image_url;
    if (req.file) {
      imageUrl = getFileUrl(req, req.file.filename);
    }
    const isThumbnail = req.body.isThumbnail === 'true' || req.body.isThumbnail === true;
    const sortOrder = Number(req.body.sortOrder) || 0;

    const image = await AdminService.addProductImage(req.params.productId, {
      imageUrl,
      isThumbnail,
      sortOrder,
    });
    return successResponse(res, image, 'Product image added successfully', 201);
  }),

  uploadProductImages: catchAsync(async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('No image files uploaded.', 400));
    }
    const images = req.files.map((file, idx) => ({
      imageUrl: getFileUrl(req, file.filename),
      isThumbnail: idx === 0,
      sortOrder: idx,
    }));
    const inserted = await AdminService.addMultipleProductImages(req.params.productId, images);
    return successResponse(res, inserted, `${inserted.length} product images uploaded successfully`, 201);
  }),

  deleteProductImage: catchAsync(async (req, res) => {
    const result = await AdminService.deleteProductImage(req.params.imageId);
    return successResponse(res, result, 'Product image deleted successfully');
  }),

  addProductVariant: catchAsync(async (req, res) => {
    const variant = await AdminService.addProductVariant(req.params.productId, req.body);
    return successResponse(res, variant, 'Product variant added successfully', 201);
  }),

  updateProductVariant: catchAsync(async (req, res) => {
    const variant = await AdminService.updateProductVariant(req.params.variantId, req.body);
    return successResponse(res, variant, 'Product variant updated successfully');
  }),

  deleteProductVariant: catchAsync(async (req, res) => {
    const result = await AdminService.deleteProductVariant(req.params.variantId);
    return successResponse(res, result, 'Product variant deleted successfully');
  }),
};

module.exports = AdminController;
