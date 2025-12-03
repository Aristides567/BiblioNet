import Document from "../models/document.js";

class DocumentService {
  async createDocument(documentData) {
    const document = new Document();
    return await document.create(documentData);
  }

  async updateDocument(documentData) {
    const document = new Document();
    return await document.update(documentData);
  }

  async deleteDocument(id) {
    const document = new Document();
    return await document.delete(id);
  }

  async getAllDocuments() {
    const document = new Document();
    return await document.getAll();
  }

  async findDocumentById(id) {
    const document = new Document();
    return await document.findById(id);
  }

  async addAuthorToDocument(documentId, authorId) {
    const document = new Document();
    return await document.addAuthor(documentId, authorId);
  }

  async removeAuthorFromDocument(documentId, authorId) {
    const document = new Document();
    return await document.removeAuthor(documentId, authorId);
  }

  async addCategoryToDocument(documentId, categoryId) {
    const document = new Document();
    return await document.addCategory(documentId, categoryId);
  }

  async removeCategoryFromDocument(documentId, categoryId) {
    const document = new Document();
    return await document.removeCategory(documentId, categoryId);
  }
}

const documentService = new DocumentService();

export default documentService;

