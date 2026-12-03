const ProductsModel = require('./products.model');
const { AppError } = require('../../middleware/error.middleware');

function generateSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ProductsService = {
  async getAllProducts(query) {
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;

    const result = await ProductsModel.findAll({
      categorySlug: query.category || null,
      gender: query.gender || null,
      minPrice: query.minPrice || null,
      maxPrice: query.maxPrice || null,
      search: query.search || null,
      isFeatured: query.featured !== undefined ? query.featured === 'true' : null,
      isDrop: query.drop !== undefined ? query.drop === 'true' : null,
      sortBy: query.sortBy || 'created_at',
      sortOrder: query.sortOrder || 'DESC',
      limit,
      offset,
    });

    return {
      products: result.products,
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  },

  async getProductBySlug(slug) {
    let product = null;
    if (/^\d+$/.test(String(slug).trim())) {
      product = await ProductsModel.findById(Number(slug));
    }
    if (!product) {
      product = await ProductsModel.findBySlug(slug);
    }
    if (!product) {
      throw new AppError(`Product with identifier '${slug}' not found.`, 404);
    }
    return product;
  },

  async getBestsellers(limit) {
    return ProductsModel.getBestsellers(limit || 8);
  },

  async getDrops(limit) {
    return ProductsModel.getDrops(limit || 8);
  },

  async createProduct(data) {
    const slug = data.slug ? generateSlug(data.slug) : generateSlug(data.title);
    const existing = await ProductsModel.findBySlug(slug);
    if (existing) {
      throw new AppError(`Product with slug '${slug}' already exists.`, 409);
    }

    const productId = await ProductsModel.createProductWithDetails({
      product: {
        category_id: data.categoryId || data.category_id,
        title: data.title,
        slug,
        description: data.description,
        price: data.price,
        compare_at_price: data.compareAtPrice || data.compare_at_price,
        sku: data.sku || `KLB-${Date.now()}`,
        gender: data.gender || 'unisex',
        is_featured: data.isFeatured ?? data.is_featured ?? false,
        is_drop: data.isDrop ?? data.is_drop ?? false,
        stock_quantity: data.stockQuantity || data.stock_quantity || 0,
      },
      images: data.images || [],
      variants: data.variants || [],
    });

    return ProductsModel.findById(productId);
  },

  async updateProduct(id, data) {
    const existing = await ProductsModel.findById(id);
    if (!existing) {
      throw new AppError('Product not found.', 404);
    }

    let slug = data.slug;
    if (slug) {
      slug = generateSlug(slug);
      const conflict = await ProductsModel.findBySlug(slug);
      if (conflict && conflict.id !== Number(id)) {
        throw new AppError(`Slug '${slug}' is already taken by another product.`, 409);
      }
    }

    return ProductsModel.updateProduct(id, {
      category_id: data.categoryId || data.category_id,
      title: data.title,
      slug,
      description: data.description,
      price: data.price,
      compare_at_price: data.compareAtPrice || data.compare_at_price,
      sku: data.sku,
      gender: data.gender,
      is_featured: data.isFeatured ?? data.is_featured,
      is_drop: data.isDrop ?? data.is_drop,
      stock_quantity: data.stockQuantity || data.stock_quantity,
    });
  },

  async deleteProduct(id) {
    const existing = await ProductsModel.findById(id);
    if (!existing) {
      throw new AppError('Product not found.', 404);
    }
    await ProductsModel.deleteProduct(id);
    return { id, deleted: true };
  },
};

module.exports = ProductsService;
