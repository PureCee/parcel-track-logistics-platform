import express from "express";

import protect from "../middleware/authMiddleware";
import authorizeRoles from "../middleware/authorizeRoles";

import {
  getAssignedDeliveries,
  getAssignedDeliveryById,
  updateDeliveryStatus,
} from "../controllers/courierController";

const router = express.Router();

// View assigned deliveries
router.get(
  "/deliveries",
  protect,
  authorizeRoles("courier"),
  getAssignedDeliveries
);

// View a particular assigned delivery
router.get(
  "/deliveries/:id",
  protect,
  authorizeRoles("courier"),
  getAssignedDeliveryById
);

// Update delivery status
router.patch(
  "/deliveries/:id/status",
  protect,
  authorizeRoles("courier"),
  updateDeliveryStatus
);

export default router;