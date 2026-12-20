import { Response } from "express";
import mongoose from "mongoose";

import Shipment from "../models/Shipment";
import TrackingEvent from "../models/TrackingEvent";
import { AuthRequest } from "../middleware/authMiddleware";
import { ShipmentStatus } from "../models/Shipment";

// GET ASSIGNED DELIVERIES
export const getAssignedDeliveries = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const shipments = await Shipment.find({
      assignedCourier: req.user.id,
    })
      .populate("customer", "fullName phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: shipments.length,
      shipments,
    });

  } catch (error) {
    console.error("Assigned deliveries error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assigned deliveries",
    });
  }
};


// GET SINGLE ASSIGNED DELIVERY
export const getAssignedDeliveryById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment ID",
      });
    }

    const shipment = await Shipment.findOne({
      _id: id,
      assignedCourier: req.user.id,
    }).populate("customer", "fullName phone");

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Assigned delivery not found",
      });
    }

    const trackingHistory = await TrackingEvent.find({
      shipment: shipment._id,
    })
      .populate("updatedBy", "fullName role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      shipment,
      trackingHistory,
    });

  } catch (error) {
    console.error("Delivery details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve delivery details",
    });
  }
};


// UPDATE DELIVERY STATUS
export const updateDeliveryStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id } = req.params;
    const { status, description } = req.body;

    // Validate shipment ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment ID",
      });
    }

    // Define permitted status transitions
    const validTransitions: Partial<
      Record<ShipmentStatus, ShipmentStatus[]>
    > = {
      Assigned: ["Picked Up"],
      "Picked Up": ["In Transit"],
      "In Transit": ["Out for Delivery"],
      "Out for Delivery": ["Delivered"],
    };

    // Find shipment assigned to logged-in courier
    const shipment = await Shipment.findOne({
      _id: id,
      assignedCourier: req.user.id,
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Assigned delivery not found",
      });
    }

    // Validate requested status
    const allowedStatuses = validTransitions[shipment.status];

    if (
      typeof status !== "string" ||
      !allowedStatuses?.includes(status as ShipmentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${shipment.status}`,
      });
    }

    // Validate optional description
    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be text and cannot exceed 500 characters",
      });
    }


// Start MongoDB transaction
const session = await mongoose.startSession();

try {
  await session.withTransaction(async () => {
    // Update shipment status
    shipment.status = status as ShipmentStatus;

    await shipment.save({ session });

    // Record tracking event
    await TrackingEvent.create(
      [
        {
          shipment: shipment._id,
          status: shipment.status,
          description:
            description?.trim() ||
            `Shipment status updated to ${shipment.status}`,
          updatedBy: req.user!.id,
        },
      ],
      { session }
    );
  });
} finally {
  await session.endSession();
}

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully",
      shipment,
    });

  } catch (error) {
    console.error("Delivery status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
    });
  }
};