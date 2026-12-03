const express = require('express');
const AdminController = require('./admin.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { uploadSingle, uploadMultiple } = require('../../middleware/upload.middleware');

const router = express.Router();

// All Admin routes require authentication and 'admin' role
router.use(authenticate, authorize('admin'));

// 1. Dashboard & Analytics
router.get('/dashboard', AdminController.getDashboard);

// 2. Inventory Management
router.get('/inventory/low-stock', AdminController.getLowStock);
router.patch(
  '/inventory/stock',
  validate({
    body: {
      id: { required: true },
      quantity: { required: true, type: 'number', min: 0 },
    },
  }),
  AdminController.updateStock
);

// 3. Customer & User Management
router.get('/customers', AdminController.getCustomers);
router.get('/customers/:id', AdminController.getCustomerDetails);
router.patch(
  '/customers/:id/role',
  validate({
    body: {
      role: { required: true, enum: ['customer', 'vip', 'admin'] },
    },
  }),
  AdminController.updateCustomerRole
);
router.delete('/customers/:id', AdminController.deleteCustomer);

// 4. Product Images Management (Supports JSON imageUrl OR direct multipart file upload)
router.post(
  '/products/:productId/images',
  uploadSingle('image'),
  AdminController.addProductImage
);

// Bulk Image Upload directly to product (Up to 10 files)
router.post(
  '/products/:productId/upload-images',
  uploadMultiple('images', 10),
  AdminController.uploadProductImages
);

router.delete('/products/images/:imageId', AdminController.deleteProductImage);

// 5. Product Variants Management (Garment matrix: size, color, collar, sleeve, fit, fabric, sku, priceAdjustment, stockQuantity)
router.post(
  '/products/:productId/variants',
  validate({
    body: {
      size: { required: true },
      color: { required: true },
    },
  }),
  AdminController.addProductVariant
);

router.put('/products/variants/:variantId', AdminController.updateProductVariant);
router.delete('/products/variants/:variantId', AdminController.deleteProductVariant);


module.exports = router;
