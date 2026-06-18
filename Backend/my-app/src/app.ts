import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/user.routes";

dotenv.config();

const app = express();
app.use(cookieParser());
app.use(cors({
  origin: ["http://localhost:3000",
   "http://192.168.1.36:3000"],
  credentials: true,
}));

// Middleware
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users",userRoutes);

export default app;


