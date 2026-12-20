import { Request, Response } from "express";
import mongoose from "mongoose";

import Shipment from "../models/Shipment";
import TrackingEvent from "../models/TrackingEvent";
import { AuthRequest } from "../middleware/authMiddleware";
import generateTrackingNumber from "../utils/generateTrackingNumber";

// CREATE SHIPMENT
export const createShipment = async (req: AuthRequest, res: Response) => {
  try {
    const {
      senderName,
      senderPhone,
      senderAddress,
      recipientName,
      recipientPhone,
      recipientAddress,
      parcelDescription,
      weight,
      category,
      deliveryOption,
    } = req.body;

    // Validate required fields
    const requiredTextFields = [
      senderName,
      senderPhone,
      senderAddress,
      recipientName,
      recipientPhone,
      recipientAddress,
      parcelDescription,
      category,
      deliveryOption,
    ];

    if (
      requiredTextFields.some(
        (field) => typeof field !== "string" || !field.trim(),
      ) ||
      weight === undefined ||
      weight === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required shipment details",
      });
    }

    const phoneRegex = /^(?:\+234|234|0)[789][01]\d{8}$/;

    if (
      !phoneRegex.test(senderPhone.trim()) ||
      !phoneRegex.test(recipientPhone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid Nigerian phone numbers",
      });
    }

    // Ensure user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    // Validate weight
    if (typeof weight !== "number" || !Number.isFinite(weight) || weight <= 0) {
      return res.status(400).json({
        success: false,
        message: "Weight must be a valid positive number",
      });
    }

    // Validate delivery option
    const validOptions = ["Standard", "Express", "Same Day"];

    if (!validOptions.includes(deliveryOption)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery option",
      });
    }

    // Generate tracking number
    const trackingNumber = generateTrackingNumber();

    // Calculate estimated delivery date
    const estimatedDeliveryDate = new Date();

    switch (deliveryOption) {
      case "Same Day":
        estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 1);
        break;

      case "Express":
        estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 2);
        break;

      case "Standard":
        estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 5);
        break;
    }

    // Create shipment
    const shipment = await Shipment.create({
      trackingNumber,
      customer: req.user.id,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim(),
      senderAddress: senderAddress.trim(),
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      recipientAddress: recipientAddress.trim(),
      parcelDescription: parcelDescription.trim(),
      weight: Number(weight),
      category: category.trim(),
      deliveryOption,
      estimatedDeliveryDate,
      status: "Pending",
    });

    try {
      await TrackingEvent.create({
        shipment: shipment._id,
        status: "Pending",
        description: "Shipment created successfully.",
        updatedBy: req.user.id,
      });
    } catch (error) {
      await Shipment.findByIdAndDelete(shipment._id);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      shipment,
    });
  } catch (error) {
    console.error("Create shipment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create shipment",
    });
  }
};

// GET CUSTOMER SHIPMENTS
export const getMyShipments = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const shipments = await Shipment.find({
      customer: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    console.error("Get shipments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shipments",
    });
  }
};

// GET SINGLE SHIPMENT
export const getShipmentById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id } = req.params;

    // Validate shipment ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment ID",
      });
    }

    // Find shipment belonging to logged-in customer
    const shipment = await Shipment.findOne({
      _id: id,
      customer: req.user.id,
    }).populate("assignedCourier", "fullName phone");

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found",
      });
    }

    // Retrieve tracking history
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
    console.error("Get shipment details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shipment details",
    });
  }
};

// PUBLIC SHIPMENT TRACKING
export const trackShipment = async (req: Request, res: Response) => {
  try {
    const trackingNumber = req.params.trackingNumber;

    if (typeof trackingNumber !== "string" || !trackingNumber.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid tracking number is required",
      });
    }

    const trackingRegex = /^PTR-\d{4}-[A-F0-9]{8}$/i;

    if (!trackingRegex.test(trackingNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid tracking number format",
      });
    }

    // Find shipment
    const shipment = await Shipment.findOne({
      trackingNumber: trackingNumber.toUpperCase().trim(),
    }).select("trackingNumber status deliveryOption createdAt updatedAt");

    // Check if shipment exists
    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found. Please check your tracking number.",
      });
    }

    // Retrieve tracking history
    const trackingHistory = await TrackingEvent.find({
      shipment: shipment._id,
    })
      .select("status description createdAt")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: "Shipment tracking retrieved successfully",
      shipment,
      trackingHistory,
    });
  } catch (error) {
    console.error("Shipment tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track shipment",
    });
  }
};
