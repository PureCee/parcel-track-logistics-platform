import express from "express";

import protect from "../middleware/authMiddleware";
import authorizeRoles from "../middleware/authorizeRoles";

import {
  getAllShipments,
  getShipmentOperations,
  assignCourier,
  getActiveCouriers,
} from "../controllers/dispatcherController.js";

const router = express.Router();

// View all shipments
router.get(
  "/shipments",
  protect,
  authorizeRoles("dispatcher", "admin"),
  getAllShipments
);

// Search, filter and paginate shipments
router.get(
  "/shipments/operations",
  protect,
  authorizeRoles("dispatcher", "admin"),
  getShipmentOperations
);

// Assign courier to shipment
router.patch(
  "/shipments/:shipmentId/assign",
  protect,
  authorizeRoles("dispatcher", "admin"),
  assignCourier
);

router.get(
  "/couriers",
  protect,
  authorizeRoles("dispatcher", "admin"),
  getActiveCouriers
);

export default router;