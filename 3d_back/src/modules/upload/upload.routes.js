const express = require('express');
const { uploadSingle, uploadMultiple, getFileUrl } = require('../../middleware/upload.middleware');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { successResponse } = require('../../utils/apiResponse');
const { AppError, catchAsync } = require('../../middleware/error.middleware');

const router = express.Router();

/**
 * POST /api/v1/upload
 * Single Image Upload (Returns live accessible URL)
 */
router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadSingle('image'),
  catchAsync(async (req, res, next) => {
    if (!req.file) {
      return next(new AppError('No image file provided for upload.', 400));
    }

    const fileUrl = getFileUrl(req, req.file.filename);

    return successResponse(
      res,
      {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        imageUrl: fileUrl,
        relativePath: `/uploads/${req.file.filename}`,
      },
      'Image uploaded successfully',
      201
    );
  })
);

/**
 * POST /api/v1/upload/multiple
 * Multiple Images Upload (Up to 10 files)
 */
router.post(
  '/multiple',
  authenticate,
  authorize('admin'),
  uploadMultiple('images', 10),
  catchAsync(async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('No image files provided for upload.', 400));
    }

    const uploaded = req.files.map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      imageUrl: getFileUrl(req, file.filename),
      relativePath: `/uploads/${file.filename}`,
    }));

    return successResponse(
      res,
      {
        count: uploaded.length,
        images: uploaded,
      },
      `${uploaded.length} images uploaded successfully`,
      201
    );
  })
);

module.exports = router;
