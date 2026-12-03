# KLUB Atelier — Production-Grade Node.js + MySQL Backend

Production-ready, highly scalable, and modular REST API backend for the **KLUB Atelier** luxury couture e-commerce web application built using **Node.js (Express.js)** and **MySQL** with raw parameterized SQL queries (`mysql2/promise`).

---

## 🏛️ Architecture & Layer Pattern

Every business module in `src/modules/<module-name>/` strictly follows a 4-layer separation of concerns:
1. **`routes.js`**: Route definitions, HTTP verbs, URL parameters, authentication (`authenticate`, `authorize`), and request validation.
2. **`controller.js`**: Request parsing, service orchestration, sending standardized responses via `apiResponse.js`.
3. **`service.js`**: Pure business logic, inventory verification, coupon validation, price and tax computations, Razorpay order generation and HMAC SHA256 signature verification.
4. **`model.js`**: Raw parameterized SQL queries (`pool.execute('... WHERE id = ?', [id])`) preventing SQL injection with high performance and zero ORM overhead.

---

## 📁 Directory Structure

```
├── .env.example
├── .env
├── package.json
├── server.js
├── schema.sql                     # Complete 13 tables DDL + seed data
├── src/
│   ├── config/
│   │   ├── db.js                 # mysql2/promise connection pool
│   │   └── razorpay.js           # Razorpay SDK initialization
│   ├── middleware/
│   │   ├── auth.middleware.js     # JWT & role authorization guards
│   │   ├── error.middleware.js    # AppError & centralized error handler
│   │   └── validate.middleware.js # Request payload schema validator
│   ├── utils/
│   │   ├── apiResponse.js         # Standardized JSON response envelope
│   │   ├── logger.js              # Colorized logger with ISO timestamps
│   │   └── token.js               # JWT sign & verify utilities
│   └── modules/
│       ├── auth/                  # Register, Login, Me
│       ├── users/                 # Profiles & Address Book
│       ├── categories/            # Category catalog & Admin CRUD
│       ├── products/              # Catalog, Bestsellers, Drops, Filters
│       ├── cart/                  # Real-time cart with stock checks
│       ├── wishlist/              # Wishlist management
│       ├── coupons/               # Discount calculations & code validation
│       ├── orders/                # Atomic checkout transaction & history
│       ├── payments/              # Razorpay orders, HMAC verification & Webhooks
│       └── tracking/              # Real-time order tracking & timeline checkpoints
```

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and set your MySQL and Razorpay credentials:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# MySQL Credentials
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=klub_atelier

# JWT Secret
JWT_SECRET=super_secret_jwt_key_klub_atelier_luxury_couture_2026_x99!
JWT_EXPIRES_IN=7d

# Razorpay Test / Live Keys
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

### 3. Initialize MySQL Database & Seed Data
Execute `schema.sql` in your MySQL terminal or database GUI (e.g. MySQL Workbench, DBeaver, phpMyAdmin):
```bash
mysql -u root -p < schema.sql
```
*This will create the `klub_atelier` database, all 13 production tables, foreign key constraints, indexes, and seed it with luxury coats, suits, cashmere knits, leather goods, and discount coupons.*

### 4. Start the Application
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

API Server will start on `http://localhost:5000`.

---

## 📡 API Endpoints Reference

### 🔐 1. Auth Module (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register user, hash password with bcrypt (12 rounds) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/v1/auth/me` | Customer | Fetch current logged in user profile |

### 👤 2. Users Module (`/api/v1/users`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/users/profile` | Customer | Get profile details |
| `PUT` | `/api/v1/users/profile` | Customer | Update name or phone |
| `GET` | `/api/v1/users/addresses` | Customer | Get user addresses |
| `POST` | `/api/v1/users/addresses` | Customer | Add new delivery address |
| `PUT` | `/api/v1/users/addresses/:id` | Customer | Update address |
| `DELETE` | `/api/v1/users/addresses/:id` | Customer | Delete address |
| `GET` | `/api/v1/users` | Admin | Get paginated user list |

### 🏷️ 3. Categories Module (`/api/v1/categories`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/categories` | Public | List active categories |
| `GET` | `/api/v1/categories/:slug` | Public | Category details by slug |
| `POST` | `/api/v1/categories` | Admin | Create category |
| `PUT` | `/api/v1/categories/:id` | Admin | Update category |
| `DELETE` | `/api/v1/categories/:id` | Admin | Delete category |

### 👗 4. Products Module (`/api/v1/products`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/products` | Public | Filter by category, gender, price, search, sort |
| `GET` | `/api/v1/products/bestsellers` | Public | Featured / best-selling couture items |
| `GET` | `/api/v1/products/drops` | Public | Limited-edition seasonal drops |
| `GET` | `/api/v1/products/:slug` | Public | Product details with variants and images |
| `POST` | `/api/v1/products` | Admin | Create product with variants and images (Transaction) |
| `PUT` | `/api/v1/products/:id` | Admin | Update product details |
| `DELETE` | `/api/v1/products/:id` | Admin | Delete product |

### 🛒 5. Cart Module (`/api/v1/cart`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/cart` | Customer | Get user cart items with live stock checks |
| `POST` | `/api/v1/cart` | Customer | Add product / variant to cart |
| `PUT` | `/api/v1/cart/:id` | Customer | Update cart item quantity |
| `DELETE` | `/api/v1/cart/:id` | Customer | Remove item from cart |
| `DELETE` | `/api/v1/cart` | Customer | Empty entire cart |

### ❤️ 6. Wishlist Module (`/api/v1/wishlist`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/wishlist` | Customer | Get user wishlist |
| `POST` | `/api/v1/wishlist` | Customer | Add product to wishlist |
| `DELETE` | `/api/v1/wishlist/:productId` | Customer | Remove product from wishlist |

### 🎟️ 7. Coupons Module (`/api/v1/coupons`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/coupons/apply` | Customer | Validate coupon, minimum cart total, return discount |
| `GET` | `/api/v1/coupons` | Public/Admin | List available coupons |
| `POST` | `/api/v1/coupons` | Admin | Create coupon |
| `DELETE` | `/api/v1/coupons/:id` | Admin | Delete coupon |

### 📦 8. Orders Module (`/api/v1/orders`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/orders/checkout` | Customer | **Atomic Transaction Checkout**: checks stock, applies coupon, deducts inventory, creates order, items, tracking, and clears cart |
| `GET` | `/api/v1/orders/my-orders` | Customer | Fetch logged in user's order history |
| `GET` | `/api/v1/orders/:id` | Customer/Admin | Full order invoice details |
| `GET` | `/api/v1/orders` | Admin | List all orders with status filter |
| `PATCH` | `/api/v1/orders/:id/status` | Admin | Update order and payment status |

### 💳 9. Payments Module (`/api/v1/payments`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/payments/razorpay/create-order` | Customer | Initialize Razorpay order (amount in paise, INR) |
| `POST` | `/api/v1/payments/razorpay/verify` | Customer | Verify payment with HMAC SHA256 signature |
| `POST` | `/api/v1/payments/razorpay/webhook` | Public | Razorpay webhook (`payment.captured`, `failed`) |

### 🚚 10. Tracking Module (`/api/v1/tracking`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/tracking/live/:trackingNumber` | Public | Live tracking with checkpoints history |
| `GET` | `/api/v1/tracking/:orderId` | Customer | Tracking details for a specific order |
| `POST` | `/api/v1/tracking/checkpoint` | Admin | Append carrier transit checkpoint |

### 👑 11. Admin Panel & Management Module (`/api/v1/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/admin/dashboard` | Admin | Executive metrics: total sales, month sales, order statuses, user count, recent orders, monthly sales graph |
| `GET` | `/api/v1/admin/inventory/low-stock` | Admin | Low inventory alerts (products & variants with stock <= 5) |
| `PATCH` | `/api/v1/admin/inventory/stock` | Admin | Direct stock quantity update for product or variant |
| `GET` | `/api/v1/admin/customers` | Admin | Customers list with order counts, total spent & search |
| `GET` | `/api/v1/admin/customers/:id` | Admin | Customer detailed profile with addresses and orders history |
| `PATCH` | `/api/v1/admin/customers/:id/role` | Admin | Update user role (`customer`, `vip`, `admin`) |
| `DELETE` | `/api/v1/admin/customers/:id` | Admin | Ban / delete customer account |
| `POST` | `/api/v1/admin/products/:productId/images` | Admin | Add image to product |
| `DELETE` | `/api/v1/admin/products/images/:imageId` | Admin | Delete product image |
| `POST` | `/api/v1/admin/products/:productId/variants` | Admin | Add size/color variant to product |
| `DELETE` | `/api/v1/admin/products/variants/:variantId` | Admin | Delete product variant |

---

## 🔒 Security & Best Practices Implemented
- **Parameterized SQL**: 100% of database interactions use `pool.execute(...)` with `?` bind parameters.
- **Atomic MySQL Transactions**: Orders and payments utilize `BEGIN TRANSACTION`, row locks, and automatic `ROLLBACK` on errors.
- **Bcrypt (12 Rounds)**: Industry standard password hashing.
- **HMAC SHA256 Signature Verification**: Cryptographic verification of payment provider payloads.
- **Helmet**: Adds secure HTTP response headers.
- **Rate Limiting**: Protects against brute-force attacks (`express-rate-limit`).
- **CORS Config**: Fine-grained origin whitelist with credentials support.
- **Centralized Error Handling**: Custom `AppError` operational class, catches MySQL constraint codes (1062, 1451, 1452).
