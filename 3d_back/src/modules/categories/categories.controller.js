const CategoriesService = require('./categories.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');
const { getFileUrl } = require('../../middleware/upload.middleware');

const CategoriesController = {
  getAll: catchAsync(async (req, res) => {
    const isAdmin = req.user && req.user.role === 'admin';
    const categories = await CategoriesService.getAllCategories(isAdmin);
    return successResponse(res, categories, 'Categories retrieved successfully');
  }),

  getBySlug: catchAsync(async (req, res) => {
    const category = await CategoriesService.getCategoryBySlug(req.params.slug);
    return successResponse(res, category, 'Category retrieved successfully');
  }),

  create: catchAsync(async (req, res) => {
    const data = { ...req.body };
    // If file was uploaded directly via multipart form
    if (req.file) {
      data.imageUrl = getFileUrl(req, req.file.filename);
    } else if (req.body.image_url) {
      data.imageUrl = req.body.image_url;
    }
    const category = await CategoriesService.createCategory(data);
    return successResponse(res, category, 'Category created successfully', 201);
  }),

  update: catchAsync(async (req, res) => {
    const data = { ...req.body };
    // If file was uploaded directly via multipart form
    if (req.file) {
      data.imageUrl = getFileUrl(req, req.file.filename);
    } else if (req.body.image_url) {
      data.imageUrl = req.body.image_url;
    }
    const category = await CategoriesService.updateCategory(req.params.id, data);
    return successResponse(res, category, 'Category updated successfully');
  }),

  delete: catchAsync(async (req, res) => {
    const result = await CategoriesService.deleteCategory(req.params.id);
    return successResponse(res, result, 'Category deleted successfully');
  }),
};

module.exports = CategoriesController;
