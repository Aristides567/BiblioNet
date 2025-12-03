import relationsModel from "../models/relationsModel.js";

class RelationServices {
  constructor() {
    this.documentRelations = new relationsModel();
  }

  /* Autores */
  async getDocumentAuthors(documentId) {
    try {
      return await this.documentRelations.getDocumentAuthors(documentId);
    } catch (error) {
      throw new Error(`Error en servicio al obtener autores: ${error.message}`);
    }
  }

  async getAvailableAuthors(documentId) {
    try {
      return await this.documentRelations.getAvailableAuthors(documentId);
    } catch (error) {
      throw new Error(
        `Error en servicio al obtener autores disponibles: ${error.message}`
      );
    }
  }

  async addAuthorToDocument(documentId, authorId) {
    try {
      const result = await this.documentRelations.addAuthorToDocument(
        documentId,
        authorId
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(`Error en servicio al agregar autor: ${error.message}`);
    }
  }

  async removeAuthorFromDocument(documentId, authorId) {
    try {
      const result = await this.documentRelations.removeAuthorFromDocument(
        documentId,
        authorId
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(`Error en servicio al remover autor: ${error.message}`);
    }
  }

  /* Categoria */
  async getDocumentCategories(documentId) {
    try {
      return await this.documentRelations.getDocumentCategories(documentId);
    } catch (error) {
      throw new Error(
        `Error en servicio al obtener categorías: ${error.message}`
      );
    }
  }

  async getAvailableCategories(documentId) {
    try {
      return await this.documentRelations.getAvailableCategories(documentId);
    } catch (error) {
      throw new Error(
        `Error en servicio al obtener categorías disponibles: ${error.message}`
      );
    }
  }

  async addCategoryToDocument(documentId, categoryId) {
    try {
      const result = await this.documentRelations.addCategoryToDocument(
        documentId,
        categoryId
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(
        `Error en servicio al agregar categoría: ${error.message}`
      );
    }
  }

  async removeCategoryFromDocument(documentId, categoryId) {
    try {
      const result = await this.documentRelations.removeCategoryFromDocument(
        documentId,
        categoryId
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(
        `Error en servicio al remover categoría: ${error.message}`
      );
    }
  }

  /* Vistas Completas */
  async getCompleteDocument(documentId) {
    try {
      return await this.documentRelations.getCompleteDocument(documentId);
    } catch (error) {
      throw new Error(
        `Error en servicio al obtener documento completo: ${error.message}`
      );
    }
  }

  /* Asignación Múltiple */
  async assignMultipleAuthors(documentId, authorIds) {
    try {
      const result = await this.documentRelations.assignMultipleAuthors(
        documentId,
        authorIds
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(
        `Error en servicio al asignar múltiples autores: ${error.message}`
      );
    }
  }

  async assignMultipleCategories(documentId, categoryIds) {
    try {
      const result = await this.documentRelations.assignMultipleCategories(
        documentId,
        categoryIds
      );

      if (result.resultado === 0) {
        throw new Error(result.mensaje);
      }

      return {
        success: true,
        message: result.mensaje,
      };
    } catch (error) {
      throw new Error(
        `Error en servicio al asignar múltiples categorías: ${error.message}`
      );
    }
  }

  /* Estadísticas */
  async getRelationsStatistics() {
    try {
      return await this.documentRelations.getRelationsStatistics();
    } catch (error) {
      throw new Error(
        `Error en servicio al obtener estadísticas: ${error.message}`
      );
    }
  }
}

const relationsService = new RelationServices();

export default relationsService;
