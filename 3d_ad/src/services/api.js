// KLUB Atelier — Enterprise API Service Client
const API_BASE = '/api/v1';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('klub_atelier_admin_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('klub_atelier_admin_token', token);
    } else {
      localStorage.removeItem('klub_atelier_admin_token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('klub_atelier_admin_token');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const isFormData = options.body instanceof FormData;
    const headers = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Automatic 401 Unauthorized handling
      if (response.status === 401) {
        this.setToken(null);
        localStorage.removeItem('klub_atelier_admin_user');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        throw new Error('Session expired. Please log in again.');
      }

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.message || (data.errors ? Object.values(data.errors).join(', ') : 'Request failed');
        throw new Error(errorMsg);
      }

      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      throw err;
    }
  }

  // Auth Endpoints
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.data?.token) {
      this.setToken(res.data.token);
      localStorage.setItem('klub_atelier_admin_user', JSON.stringify(res.data.user));
    }
    return res;
  }

  logout() {
    this.setToken(null);
    localStorage.removeItem('klub_atelier_admin_user');
    window.location.href = '/login';
  }

  // Dashboard & Metrics
  async getDashboardMetrics() {
    return this.request('/admin/dashboard');
  }

  // Inventory Endpoints
  async getLowStock(threshold = 5) {
    return this.request(`/admin/inventory/low-stock?threshold=${threshold}`);
  }

  async updateStock(type, id, quantity) {
    return this.request('/admin/inventory/stock', {
      method: 'PATCH',
      body: JSON.stringify({ type, id: Number(id), quantity: Number(quantity) }),
    });
  }

  // Products & Variants Endpoints
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/products${query ? `?${query}` : ''}`);
  }

  async getProductById(id) {
    return this.request(`/products/${id}`);
  }

  async createProduct(productData) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id, productData) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  async addProductImage(productId, { imageUrl, isThumbnail = false, sortOrder = 0 }) {
    return this.request(`/admin/products/${productId}/images`, {
      method: 'POST',
      body: JSON.stringify({ imageUrl, isThumbnail, sortOrder }),
    });
  }

  async deleteProductImage(imageId) {
    return this.request(`/admin/products/images/${imageId}`, {
      method: 'DELETE',
    });
  }

  // Dedicated File Upload Endpoints (Multipart)
  async uploadSingle(file) {
    const formData = new FormData();
    formData.append('image', file);
    return this.request('/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async uploadMultiple(files) {
    const formData = new FormData();
    for (const f of files) {
      formData.append('images', f);
    }
    return this.request('/upload/multiple', {
      method: 'POST',
      body: formData,
    });
  }

  async uploadProductImages(productId, files) {
    const formData = new FormData();
    for (const f of files) {
      formData.append('images', f);
    }
    return this.request(`/admin/products/${productId}/upload-images`, {
      method: 'POST',
      body: formData,
    });
  }

  async addProductVariant(productId, variantData) {
    return this.request(`/admin/products/${productId}/variants`, {
      method: 'POST',
      body: JSON.stringify({
        size: variantData.size || 'M',
        color: variantData.color || '',
        collar: variantData.collar || null,
        sleeve: variantData.sleeve || null,
        fit: variantData.fit || null,
        fabric: variantData.fabric || null,
        sku: variantData.sku || null,
        priceAdjustment: Number(variantData.priceAdjustment || variantData.price_adjustment || 0),
        stockQuantity: Number(variantData.stockQuantity || variantData.stock_quantity || 0),
      }),
    });
  }

  async updateProductVariant(variantId, variantData) {
    return this.request(`/admin/products/variants/${variantId}`, {
      method: 'PUT',
      body: JSON.stringify({
        size: variantData.size,
        color: variantData.color,
        collar: variantData.collar,
        sleeve: variantData.sleeve,
        fit: variantData.fit,
        fabric: variantData.fabric,
        sku: variantData.sku,
        priceAdjustment: variantData.priceAdjustment !== undefined ? Number(variantData.priceAdjustment) : (variantData.price_adjustment !== undefined ? Number(variantData.price_adjustment) : undefined),
        stockQuantity: variantData.stockQuantity !== undefined ? Number(variantData.stockQuantity) : (variantData.stock_quantity !== undefined ? Number(variantData.stock_quantity) : undefined),
      }),
    });
  }

  async deleteProductVariant(variantId) {
    return this.request(`/admin/products/variants/${variantId}`, {
      method: 'DELETE',
    });
  }

  // Categories Endpoints
  async getCategories() {
    return this.request('/categories');
  }

  async createCategory({ name, description, imageUrl }) {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description, imageUrl }),
    });
  }

  async updateCategory(id, { name, description, imageUrl }) {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description, imageUrl }),
    });
  }

  async deleteCategory(id) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Orders & Fulfillment Endpoints
  async getOrders(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/orders${query ? `?${query}` : ''}`);
  }

  async getOrderById(id) {
    return this.request(`/orders/${id}`);
  }

  async updateOrderStatus(id, { orderStatus, paymentStatus }) {
    return this.request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus, paymentStatus }),
    });
  }

  async addTrackingCheckpoint({ orderId, status, location, description }) {
    return this.request('/tracking/checkpoint', {
      method: 'POST',
      body: JSON.stringify({ orderId, status, location, description }),
    });
  }

  // Customers Endpoints
  async getCustomers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/customers${query ? `?${query}` : ''}`);
  }

  async getCustomerById(id) {
    return this.request(`/admin/customers/${id}`);
  }

  async updateCustomerRole(id, role) {
    return this.request(`/admin/customers/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  }

  async deleteCustomer(id) {
    return this.request(`/admin/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Coupons Endpoints
  async getCoupons() {
    return this.request('/coupons');
  }

  async createCoupon(couponData) {
    return this.request('/coupons', {
      method: 'POST',
      body: JSON.stringify(couponData),
    });
  }

  async updateCoupon(id, couponData) {
    return this.request(`/coupons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(couponData),
    });
  }

  async deleteCoupon(id) {
    return this.request(`/coupons/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();

// Utility formatters
export const formatCurrency = (val) => {
  const num = Number(val) || 0;
  // Format with Indian currency representation
  return '₹' + num.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return dateString;
  }
};
