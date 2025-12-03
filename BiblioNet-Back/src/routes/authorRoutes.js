import express from "express";
import authorController from "../controllers/authorController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/create', authMiddleware, authorController.createAuthor);
router.put('/update/:id', authMiddleware, authorController.updateAuthor);
router.delete('/delete/:id', authMiddleware, authorController.deleteAuthor);
router.get('/', authMiddleware, authorController.getAllAuthors);

export default router;