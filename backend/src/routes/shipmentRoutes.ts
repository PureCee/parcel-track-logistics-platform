import express from "express";

import protect from "../middleware/authMiddleware";
import authorizeRoles from "../middleware/authorizeRoles";

import {
  createShipment,
  getMyShipments,
  getShipmentById,
  trackShipment,
} from "../controllers/shipmentController";

const router = express.Router();

// Create shipment
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createShipment
);

// Get customer's shipments
router.get(
  "/my-shipments",
  protect,
  authorizeRoles("customer"),
  getMyShipments
);


// Public shipment tracking
router.get("/track/:trackingNumber", trackShipment);

// Get single shipment
router.get(
  "/:id",
  protect,
  authorizeRoles("customer"),
  getShipmentById
);

export default router;