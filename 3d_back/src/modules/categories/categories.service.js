const CategoriesModel = require('./categories.model');
const { AppError } = require('../../middleware/error.middleware');

function generateSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CategoriesService = {
  async getAllCategories(isAdmin = false) {
    return CategoriesModel.findAll({ onlyActive: !isAdmin });
  },

  async getCategoryBySlug(slug) {
    const category = await CategoriesModel.findBySlug(slug);
    if (!category) {
      throw new AppError('Category not found.', 404);
    }
    return category;
  },

  async createCategory(data) {
    const slug = data.slug ? generateSlug(data.slug) : generateSlug(data.name);
    const existing = await CategoriesModel.findBySlug(slug);
    if (existing) {
      throw new AppError(`Category slug '${slug}' already exists.`, 409);
    }

    const id = await CategoriesModel.create({
      ...data,
      slug,
    });
    return CategoriesModel.findById(id);
  },

  async updateCategory(id, data) {
    const existing = await CategoriesModel.findById(id);
    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    let slug = data.slug;
    if (slug) {
      slug = generateSlug(slug);
      const conflict = await CategoriesModel.findBySlug(slug);
      if (conflict && conflict.id !== Number(id)) {
        throw new AppError(`Category slug '${slug}' is already taken.`, 409);
      }
    }

    return CategoriesModel.update(id, {
      ...data,
      slug,
    });
  },

  async deleteCategory(id) {
    const existing = await CategoriesModel.findById(id);
    if (!existing) {
      throw new AppError('Category not found.', 404);
    }
    await CategoriesModel.delete(id);
    return { id, deleted: true };
  },
};

module.exports = CategoriesService;
