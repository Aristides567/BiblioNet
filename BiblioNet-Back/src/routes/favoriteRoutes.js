import express from "express";
import favoriteController from "../controllers/favoriteController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Crear / eliminar favorito
router.post("/", authMiddleware, favoriteController.addFavorite);
router.delete("/:usuarioId/:documentoId", authMiddleware, favoriteController.removeFavorite);

// Consultas
router.get("/user/:usuarioId", favoriteController.getFavoritesByUser);
router.get("/document/:documentoId", favoriteController.getFavoritesByDocument);

export default router;

