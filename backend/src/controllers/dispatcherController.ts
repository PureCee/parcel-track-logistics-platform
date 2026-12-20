import { Request, Response } from "express";
import Shipment from "../models/Shipment";
import { AuthRequest } from "../middleware/authMiddleware";
import mongoose from "mongoose";
import User from "../models/User";
import TrackingEvent from "../models/TrackingEvent";



const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET ALL SHIPMENTS
export const getAllShipments = async (req: AuthRequest, res: Response) => {
  try {
    const shipments = await Shipment.find()
      .populate("customer", "fullName email phone")
      .populate("assignedCourier", "fullName phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    console.error("Get all shipments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shipments",
    });
  }
};

// GET SHIPMENT OPERATIONS
export const getShipmentOperations = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const { search, status, courier, page = "1", limit = "10" } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter: Record<string, unknown> = {};

    // Search by tracking number
    if (typeof search === "string" && search.trim()) {
  filter.trackingNumber = {
  $regex: escapeRegex(search.trim()),
  $options: "i",
};
    }

    // Filter by shipment status
   const validStatuses = [
  "Pending",
  "Confirmed",
  "Assigned",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

if (typeof status === "string" && status.trim()) {
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid shipment status",
    });
  }

  filter.status = status;
}

    // Filter by assigned courier
if (typeof courier === "string" && courier.trim()) {
  if (!mongoose.isValidObjectId(courier)) {
    return res.status(400).json({
      success: false,
      message: "Invalid courier ID",
    });
  }

  filter.assignedCourier = courier;
}

    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .populate("customer", "fullName email phone")
        .populate("assignedCourier", "fullName phone")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),

      Shipment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      currentPage,
      totalPages: Math.ceil(total / pageSize),
      shipments,
    });
  } catch (error) {
    console.error("Shipment operations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shipment operations",
    });
  }
};

// ASSIGN COURIER TO SHIPMENT
export const assignCourier = async (req: AuthRequest, res: Response) => {
  try {
    // Ensure dispatcher is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const { shipmentId } = req.params;
    const { courierId } = req.body;

    // Validate required information
    if (!courierId) {
      return res.status(400).json({
        success: false,
        message: "Courier ID is required",
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.isValidObjectId(shipmentId) ||
      !mongoose.isValidObjectId(courierId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment or courier ID",
      });
    }

    // Find courier
    const courier = await User.findOne({
      _id: courierId,
      role: "courier",
      isActive: true,
    });

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: "Active courier account not found",
      });
    }

    // Find shipment
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found",
      });
    }

    // Check shipment status
    if (!["Pending", "Confirmed"].includes(shipment.status)) {
      return res.status(400).json({
        success: false,
        message: "This shipment can no longer be assigned",
      });
    }

    // Start MongoDB transaction
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Assign courier
        shipment.assignedCourier = courier._id;
        shipment.status = "Assigned";

        await shipment.save({ session });

        // Record tracking event
        await TrackingEvent.create(
          [
            {
              shipment: shipment._id,
              status: "Assigned",
              description: `Shipment assigned to courier ${courier.fullName}`,
              updatedBy: req.user!.id,
            },
          ],
          { session },
        );
      });
    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      success: true,
      message: "Courier assigned successfully",
      shipment,
    });
  } catch (error) {
    console.error("Courier assignment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign courier",
    });
  }
};

export const getActiveCouriers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const couriers = await User.find({
      role: "courier",
      isActive: true,
    })
      .select("fullName phone")
      .sort({ fullName: 1 });

    res.status(200).json({
      success: true,
      couriers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve couriers.",
    });
  }
};
