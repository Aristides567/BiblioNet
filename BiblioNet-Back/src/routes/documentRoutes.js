import express from "express";
import documentController from "../controllers/documentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Documentos
router.post("/create", authMiddleware, documentController.createDocument);
router.put("/update/:id", authMiddleware, documentController.updateDocument);
router.delete("/delete/:id", authMiddleware, documentController.deleteDocument);
router.get("/", documentController.getAllDocuments);
router.get("/:id", documentController.findDocumentById);

// Relaciones con autores
router.post("/:id/authors", authMiddleware, documentController.addAuthor);
router.delete(
  "/:id/authors/:autorId",
  authMiddleware,
  documentController.removeAuthor
);

// Relaciones con categorías
router.post("/:id/categories", authMiddleware, documentController.addCategory);
router.delete(
  "/:id/categories/:categoriaId",
  authMiddleware,
  documentController.removeCategory
);

export default router;
