const express = require('express');
const ProductsController = require('./products.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

const { uploadMultiple } = require('../../middleware/upload.middleware');

const router = express.Router();

// Specific routes before slug param
router.get('/bestsellers', ProductsController.getBestsellers);
router.get('/drops', ProductsController.getDrops);
router.get('/', ProductsController.getAll);
router.get('/:slug', ProductsController.getBySlug);

// Admin-only product mutation routes (Supports JSON or multipart file uploads)
router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadMultiple('images', 10),
  ProductsController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadMultiple('images', 10),
  ProductsController.update
);

router.delete('/:id', authenticate, authorize('admin'), ProductsController.delete);

module.exports = router;
