
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
} from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", authenticateUser, getCurrentUser);
router.put("/profile", authenticateUser, updateProfile);

router.put("/change-password", authenticateUser, changePassword);

export default router;
