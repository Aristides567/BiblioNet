import express from "express";
import categoryController from "../controllers/categoryController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", categoryController.createCategory);
router.put("/update/:id", authMiddleware, categoryController.updateCategory);
router.delete("/delete/:id", authMiddleware, categoryController.deleteCategory);
router.get("/", authMiddleware, categoryController.getAllCategories);

export default router;