import express from "express";
import UserController from "../controllers/userController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", UserController.register);
router.post("/login", UserController.login);
router.get("/:id", UserController.FindByID);

//Admin
router.get("/", UserController.getAll);
router.post("/create", UserController.createUser);
router.put("/update/:id", authMiddleware, UserController.updateUser);
router.delete("/delete/:id", authMiddleware, UserController.deleteUser);

export default router;
