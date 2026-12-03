const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const logger = require('./src/utils/logger');
const { checkConnection } = require('./src/config/db');
const { errorHandler, AppError } = require('./src/middleware/error.middleware');

// Route Imports
const authRoutes = require('./src/modules/auth/auth.routes');
const usersRoutes = require('./src/modules/users/users.routes');
const categoriesRoutes = require('./src/modules/categories/categories.routes');
const productsRoutes = require('./src/modules/products/products.routes');
const cartRoutes = require('./src/modules/cart/cart.routes');
const wishlistRoutes = require('./src/modules/wishlist/wishlist.routes');
const couponsRoutes = require('./src/modules/coupons/coupons.routes');
const ordersRoutes = require('./src/modules/orders/orders.routes');
const paymentsRoutes = require('./src/modules/payments/payments.routes');
const trackingRoutes = require('./src/modules/tracking/tracking.routes');
const adminRoutes = require('./src/modules/admin/admin.routes');
const uploadRoutes = require('./src/modules/upload/upload.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// 1. Security Headers via Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. CORS Configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('Blocked by CORS policy.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-razorpay-signature'],
  })
);

// 3. Global Rate Limiter (Disabled for seamless development & admin operations)
/*
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});
app.use('/api/', limiter);
*/

// 4. Body Parsers with Raw Body Capture (Crucial for Payment Gateway Webhook verification)
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf.toString();
    },
    limit: '10mb',
  })
);
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploaded product & category media
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 5. Request Logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} [${res.statusCode}] - ${duration}ms`);
  });
  next();
});

// 6. Health Check Endpoint
app.get('/health', async (req, res) => {
  const dbStatus = await checkConnection();
  res.status(dbStatus.connected ? 200 : 503).json({
    status: dbStatus.connected ? 'healthy' : 'degraded',
    service: 'KLUB Atelier Luxury E-Commerce API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

// Root welcome endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'KLUB Atelier REST API',
    version: '1.0.0',
    status: 'online',
    docs: '/api/v1',
  });
});

// 7. API Routes Mount (v1)
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, usersRoutes);
app.use(`${API_PREFIX}/categories`, categoriesRoutes);
app.use(`${API_PREFIX}/products`, productsRoutes);
app.use(`${API_PREFIX}/cart`, cartRoutes);
app.use(`${API_PREFIX}/wishlist`, wishlistRoutes);
app.use(`${API_PREFIX}/coupons`, couponsRoutes);
app.use(`${API_PREFIX}/orders`, ordersRoutes);
app.use(`${API_PREFIX}/payments`, paymentsRoutes);
app.use(`${API_PREFIX}/tracking`, trackingRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);
app.use(`${API_PREFIX}/upload`, uploadRoutes);

// 8. 404 Handler for Unmatched Endpoints
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find endpoint ${req.originalUrl} on this server.`, 404));
});

// 9. Centralized Error Handling Middleware
app.use(errorHandler);

// 10. Start Server and Ping DB
let server;
if (require.main === module) {
  server = app.listen(PORT, async () => {
    logger.success(`========================================================`);
    logger.success(`  KLUB ATELIER BACKEND API SERVER RUNNING ON PORT ${PORT} `);
    logger.success(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.success(`  API Base URL: http://localhost:${PORT}/api/v1`);
    logger.success(`========================================================`);

    const dbStatus = await checkConnection();
    if (dbStatus.connected) {
      logger.success(`  Database: ${dbStatus.message}`);
    } else {
      logger.warn(`  Database: ${dbStatus.message}`);
      logger.warn(`  (Ensure MySQL is running and execute 'schema.sql' to initialize)`);
    }
  });

  // Graceful Shutdown
  const shutdown = () => {
    logger.info('Shutting down server gracefully...');
    if (server) {
      server.close(() => {
        logger.info('Process terminated.');
        process.exit(0);
      });
    } else {
      process.exit(0);
    }
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = app;

