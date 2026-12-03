const logger = require('../utils/logger');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Custom Operational Error Class
 */
class AppError extends Error {
  constructor(message, statusCode = 400, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Async Error Handler Wrapper to eliminate repetitive try/catch
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Global Express Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Log error with context
  logger.error(`[${req.method}] ${req.originalUrl} - Status: ${statusCode} - Error: ${message}`);
  if (err.stack && process.env.NODE_ENV !== 'production') {
    logger.debug(err.stack);
  }

  // Handle MySQL Duplicate Entry (Error 1062 / ER_DUP_ENTRY)
  if (err.errno === 1062 || err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    const match = err.sqlMessage ? err.sqlMessage.match(/Duplicate entry '(.*)' for key '(.*)'/) : null;
    message = match ? `Field value '${match[1]}' already exists.` : 'Duplicate entry found. Record already exists.';
  }

  // Handle MySQL Foreign Key Constraint Failures (1451, 1452)
  if (err.errno === 1452 || err.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 400;
    message = 'Invalid reference. The related resource does not exist.';
  }

  if (err.errno === 1451 || err.code === 'ER_ROW_IS_REFERENCED_2') {
    statusCode = 400;
    message = 'Cannot delete or update parent resource because related records exist.';
  }

  // Handle JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid or malformed authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired. Please log in again.';
  }

  return errorResponse(res, message, statusCode, errors);
};

module.exports = {
  AppError,
  catchAsync,
  errorHandler,
};
