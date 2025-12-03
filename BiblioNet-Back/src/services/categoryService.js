import Category from "../models/category.js";

class CategoryService {
  async createCategory(categoryData) {
    const category = new Category();
    return await category.create(categoryData);
  }

  async updateCategory(categoryData) {
    const category = new Category();
    return await category.update(categoryData);
  }

  async deleteCategory(id) {
    const category = new Category();
    return await category.delete(id);
  }

  async getAllCategories() {
    const category = new Category();
    return await category.getAll();
  }
}

const categoryServices = new CategoryService();

export default categoryServices;
