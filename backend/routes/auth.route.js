import express from "express";
import { register, login, getUsers } from "../controllers/auth.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/users", protectRoute, getUsers);

export { router as authRoutes };
