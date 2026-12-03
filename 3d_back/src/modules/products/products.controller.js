const ProductsService = require('./products.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const { getFileUrl } = require('../../middleware/upload.middleware');

const ProductsController = {
  getAll: catchAsync(async (req, res) => {
    const data = await ProductsService.getAllProducts(req.query);
    return successResponse(res, data.products, 'Products retrieved successfully', 200, {
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    });
  }),

  getBySlug: catchAsync(async (req, res) => {
    const product = await ProductsService.getProductBySlug(req.params.slug);
    return successResponse(res, product, 'Product retrieved successfully');
  }),

  getBestsellers: catchAsync(async (req, res) => {
    const products = await ProductsService.getBestsellers(req.query.limit);
    return successResponse(res, products, 'Bestsellers retrieved successfully');
  }),

  getDrops: catchAsync(async (req, res) => {
    const products = await ProductsService.getDrops(req.query.limit);
    return successResponse(res, products, 'Exclusive drops retrieved successfully');
  }),

  create: catchAsync(async (req, res) => {
    const data = { ...req.body };

    // Support stringified arrays from multipart/form-data
    if (typeof data.variants === 'string') {
      try { data.variants = JSON.parse(data.variants); } catch (e) { data.variants = []; }
    }
    if (typeof data.images === 'string') {
      try { data.images = JSON.parse(data.images); } catch (e) { data.images = []; }
    }
    if (!Array.isArray(data.images)) {
      data.images = data.images ? [data.images] : [];
    }

    // Attach any directly uploaded files
    if (req.files && req.files.length > 0) {
      const uploadedImages = req.files.map((file, idx) => ({
        imageUrl: getFileUrl(req, file.filename),
        isThumbnail: idx === 0 && data.images.length === 0,
        sortOrder: idx,
      }));
      data.images = [...uploadedImages, ...data.images];
    }

    const product = await ProductsService.createProduct(data);
    return successResponse(res, product, 'Product created successfully', 201);
  }),

  update: catchAsync(async (req, res) => {
    const data = { ...req.body };
    if (typeof data.variants === 'string') {
      try { data.variants = JSON.parse(data.variants); } catch (e) {}
    }
    const product = await ProductsService.updateProduct(req.params.id, data);
    return successResponse(res, product, 'Product updated successfully');
  }),

  delete: catchAsync(async (req, res) => {
    const result = await ProductsService.deleteProduct(req.params.id);
    return successResponse(res, result, 'Product deleted successfully');
  }),
};

module.exports = ProductsController;
