import express from "express";
import relationController from "../controllers/relationController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Autores */
router.get("/:id/authors", 
  authMiddleware, 
  relationController.getDocumentAuthors
);

router.get("/:id/authors/available", 
  authMiddleware, 
  relationController.getAvailableAuthors
);

router.post("/:id/authors", 
  authMiddleware, 
  relationController.addAuthorToDocument
);

router.delete("/:id/authors/:authorId", 
  authMiddleware, 
  relationController.removeAuthorFromDocument
);

/* Categorias */
router.get("/:id/categories", 
  authMiddleware, 
  relationController.getDocumentCategories
);

router.get("/:id/categories/available", 
  authMiddleware, 
  relationController.getAvailableCategories
);

router.post("/:id/categories", 
  authMiddleware, 
  relationController.addCategoryToDocument
);

router.delete("/:id/categories/:categoryId", 
  authMiddleware, 
  relationController.removeCategoryFromDocument
);

/* Vistas Completas */
router.get("/:id/complete", 
  authMiddleware, 
  relationController.getCompleteDocument
);

/* ASIGNACIÓN MÚLTIPLE */
router.post("/:id/authors/multiple", 
  authMiddleware, 
  relationController.assignMultipleAuthors
);

router.post("/:id/categories/multiple", 
  authMiddleware, 
  relationController.assignMultipleCategories
);

/* ESTADÍSTICAS */
router.get("/relations/stats", 
  authMiddleware, 
  relationController.getRelationsStatistics
);

export default router;