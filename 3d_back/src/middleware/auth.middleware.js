const { verifyToken } = require('../utils/token');
const { AppError } = require('./error.middleware');
const { pool } = require('../config/db');

/**
 * Mandatory Authentication Middleware
 */
async function authenticate(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
    }

    const decoded = verifyToken(token);

    // Verify user still exists in database
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    req.user = rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Role-Based Access Control Guard
 * @param  {...string} roles - e.g. 'admin', 'vip'
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied. Role '${req.user.role}' is not authorized to access this resource.`, 403)
      );
    }

    next();
  };
}

/**
 * Optional Authentication Middleware (for public routes that personalize when token is provided)
 */
async function optionalAuth(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);
      const [rows] = await pool.execute(
        'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
        [decoded.id]
      );
      if (rows && rows.length > 0) {
        req.user = rows[0];
      }
    }
    next();
  } catch (err) {
    // Silently continue for optional authentication
    next();
  }
}

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
};
