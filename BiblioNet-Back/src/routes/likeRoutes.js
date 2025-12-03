import express from "express";
import likeController from "../controllers/likeController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Crear / eliminar like
router.post("/", authMiddleware, likeController.addLike);
router.delete("/:usuarioId/:documentoId", authMiddleware, likeController.removeLike);

// Consultas
router.get("/user/:usuarioId", likeController.getLikesByUser);
router.get("/document/:documentoId", likeController.getLikesByDocument);

export default router;

