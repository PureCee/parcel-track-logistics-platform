import express from "express";
import authRateLimiter from "../middleware/authRateLimiter.js";

import {
  registerUser,
  loginUser,
} from "../controllers/authController";

const router = express.Router();

// Customer registration
router.post("/register", authRateLimiter, registerUser);

// User login
router.post("/login", authRateLimiter, loginUser);

export default router;