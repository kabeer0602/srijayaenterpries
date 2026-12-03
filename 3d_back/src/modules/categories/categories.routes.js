const express = require('express');
const CategoriesController = require('./categories.controller');
const { authenticate, authorize, optionalAuth } = require('../../middleware/auth.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');

const router = express.Router();

// Public routes (with optional auth to detect admin)
router.get('/', optionalAuth, CategoriesController.getAll);
router.get('/:slug', CategoriesController.getBySlug);

// Admin-only management (supports both JSON body with imageUrl OR multipart file 'image')
router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadSingle('image'),
  CategoriesController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadSingle('image'),
  CategoriesController.update
);

router.delete('/:id', authenticate, authorize('admin'), CategoriesController.delete);

module.exports = router;
