import documentService from "../services/documentService.js";

class DocumentController {
  async createDocument(req, res, next) {
    try {
      const document = await documentService.createDocument(req.body);
      res.status(201).json({
        success: true,
        message: "Documento creado",
        data: document,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateDocument(req, res, next) {
    try {
      const document = await documentService.updateDocument({
        ...req.body,
        id: Number(req.params.id),
      });
      res.status(200).json({
        success: true,
        message: "Documento actualizado",
        data: document,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteDocument(req, res, next) {
    try {
      const document = await documentService.deleteDocument(Number(req.params.id));
      res.status(200).json({
        success: true,
        message: "Documento eliminado",
        data: document,
      });
    } catch (err) {
      next(err);
    }
  }

  async getAllDocuments(req, res, next) {
    try {
      const documents = await documentService.getAllDocuments();
      res.status(200).json({
        success: true,
        message: "Documentos encontrados",
        data: documents,
      });
    } catch (err) {
      next(err);
    }
  }

  async findDocumentById(req, res, next) {
    try {
      const documents = await documentService.findDocumentById(Number(req.params.id));
      res.status(200).json({
        success: true,
        message: "Documento encontrado",
        data: documents,
      });
    } catch (err) {
      next(err);
    }
  }

  async addAuthor(req, res, next) {
    try {
      const result = await documentService.addAuthorToDocument(
        Number(req.params.id),
        Number(req.body.autor_id)
      );
      res.status(200).json({
        success: true,
        message: "Autor asociado al documento",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async removeAuthor(req, res, next) {
    try {
      const result = await documentService.removeAuthorFromDocument(
        Number(req.params.id),
        Number(req.params.autorId)
      );
      res.status(200).json({
        success: true,
        message: "Autor eliminado del documento",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async addCategory(req, res, next) {
    try {
      const result = await documentService.addCategoryToDocument(
        Number(req.params.id),
        Number(req.body.categoria_id)
      );
      res.status(200).json({
        success: true,
        message: "Categoría asociada al documento",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async removeCategory(req, res, next) {
    try {
      const result = await documentService.removeCategoryFromDocument(
        Number(req.params.id),
        Number(req.params.categoriaId)
      );
      res.status(200).json({
        success: true,
        message: "Categoría eliminada del documento",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
}

const documentController = new DocumentController();

export default documentController;

