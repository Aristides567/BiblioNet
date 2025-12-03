import relationServices from "../services/relationsService.js";

class RelationController {
  /* Autores */
  async getDocumentAuthors(req, res, next) {
    try {
      const { id } = req.params;
      const authors = await relationServices.getDocumentAuthors(id);
      
      res.status(200).json({
        success: true,
        message: "Autores del documento obtenidos",
        data: authors
      });
    } catch (error) {
      next(error);
    }
  }

  async getAvailableAuthors(req, res, next) {
    try {
      const { id } = req.params;
      const authors = await relationServices.getAvailableAuthors(id);
      
      res.status(200).json({
        success: true,
        message: "Autores disponibles obtenidos",
        data: authors
      });
    } catch (error) {
      next(error);
    }
  }

  async addAuthorToDocument(req, res, next) {
    try {
      const { id } = req.params;
      const { autor_id } = req.body;
      
      if (!autor_id) {
        return res.status(400).json({
          success: false,
          message: "El ID del autor es requerido"
        });
      }
      
      const result = await relationServices.addAuthorToDocument(id, autor_id);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async removeAuthorFromDocument(req, res, next) {
    try {
      const { id, authorId } = req.params;
      
      const result = await relationServices.removeAuthorFromDocument(id, authorId);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /* Categorias */
  async getDocumentCategories(req, res, next) {
    try {
      const { id } = req.params;
      const categories = await relationServices.getDocumentCategories(id);
      
      res.status(200).json({
        success: true,
        message: "Categorías del documento obtenidas",
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }

  async getAvailableCategories(req, res, next) {
    try {
      const { id } = req.params;
      const categories = await relationServices.getAvailableCategories(id);
      
      res.status(200).json({
        success: true,
        message: "Categorías disponibles obtenidas",
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }

  async addCategoryToDocument(req, res, next) {
    try {
      const { id } = req.params;
      const { categoria_id } = req.body;
      
      if (!categoria_id) {
        return res.status(400).json({
          success: false,
          message: "El ID de la categoría es requerido"
        });
      }
      
      const result = await relationServices.addCategoryToDocument(id, categoria_id);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async removeCategoryFromDocument(req, res, next) {
    try {
      const { id, categoryId } = req.params;
      
      const result = await relationServices.removeCategoryFromDocument(id, categoryId);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /* Vistas Completas */
  async getCompleteDocument(req, res, next) {
    try {
      const { id } = req.params;
      const documentData = await relationServices.getCompleteDocument(id);
      
      res.status(200).json({
        success: true,
        message: "Documento completo obtenido",
        data: documentData
      });
    } catch (error) {
      next(error);
    }
  }

  /* Asignación Múltiple */
  async assignMultipleAuthors(req, res, next) {
    try {
      const { id } = req.params;
      const { authorIds } = req.body;
      
      if (!authorIds || !Array.isArray(authorIds) || authorIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Se requiere un array de IDs de autores"
        });
      }
      
      const result = await relationServices.assignMultipleAuthors(id, authorIds);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async assignMultipleCategories(req, res, next) {
    try {
      const { id } = req.params;
      const { categoryIds } = req.body;
      
      if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Se requiere un array de IDs de categorías"
        });
      }
      
      const result = await relationServices.assignMultipleCategories(id, categoryIds);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /* Estadísticas */
  async getRelationsStatistics(req, res, next) {
    try {
      const statistics = await relationServices.getRelationsStatistics();
      
      res.status(200).json({
        success: true,
        message: "Estadísticas de relaciones obtenidas",
        data: statistics
      });
    } catch (error) {
      next(error);
    }
  }
}

const relationController = new RelationController();

export default relationController;