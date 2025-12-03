import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import authorRoutes from "./routes/authorRoutes.js";
import likeRoutes from "./routes/likeRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";
import documentRelationsRoutes from "./routes/relationRoutes.js";

const app = express();

//Middleware
app.use(cors());
app.use(express.json());

//Rutas
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/authors", authorRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/documents", documentRelationsRoutes); 

export default app;
