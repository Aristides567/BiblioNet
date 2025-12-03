import categoryService from "../services/categoryService.js";

class CategoryController {
  async createCategory(req, res, next) {
    try {
      const category = await categoryService.createCategory(req.body);
      res.status(201).json({
        success: true,
        message: "Categoria Creada",
        data: category,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateCategory(req, res, next) {
    try {
      const category = await categoryService.updateCategory(req.body);
      res.status(200).json({
        success: true,
        message: "Categoria actualizada",
        data: category,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteCategory(req, res, next) {
    try {
      const category = await categoryService.deleteCategory(req.params.id);
      res.status(200).json({
        success: true,
        message: "Categoria eliminada",
        data: category,
      });
    } catch (err) {
      next(err);
    }
  }

  async getAllCategories(req, res, next) {
    try {
      const categories = await categoryService.getAllCategories();
      res.status(200).json({
        success: true,
        message: "Categorias encontradas",
        data: categories,
      });
    } catch (err) {
      next(err);
    }
  }
}

const categoryController = new CategoryController();

export default categoryController;
