import express from "express";

import protect from "../middleware/authMiddleware";
import authorizeRoles from "../middleware/authorizeRoles";

import {
  createStaffAccount,
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAdminDashboardStats,
  getAllShipments,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController";

const router = express.Router();

// Get all users
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);

// Update user role
router.patch(
  "/users/:id/role",
  protect,
  authorizeRoles("admin"),
  updateUserRole,
);

// Activate or deactivate user
router.patch(
  "/users/:id/status",
  protect,
  authorizeRoles("admin"),
  updateUserStatus,
);

router.post("/staff", protect, authorizeRoles("admin"), createStaffAccount);

// Get all shipments
router.get("/shipments", protect, authorizeRoles("admin"), getAllShipments);

// Admin dashboard statistics
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  getAdminDashboardStats,
);

// Get admin profile
router.get("/profile", protect, authorizeRoles("admin"), getAdminProfile);

// Update admin profile
router.patch("/profile", protect, authorizeRoles("admin"), updateAdminProfile);

// Change admin password
router.patch(
  "/change-password",
  protect,
  authorizeRoles("admin"),
  changeAdminPassword,
);

export default router;
