import express from "express";
import adminDashboardController from "../controllers/adminDashboardController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/documents/summary", adminDashboardController.getDocumentsSummary);
router.get("/documents/top", adminDashboardController.getTopDocuments);
router.get("/users/activity", adminDashboardController.getUsersActivity);
router.get("/documents/:id", adminDashboardController.getDocumentDetail);

export default router;

