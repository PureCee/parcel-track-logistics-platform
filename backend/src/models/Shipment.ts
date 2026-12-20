import mongoose, { Document, Schema } from "mongoose";

// Shipment statuses
export type ShipmentStatus =
  | "Pending"
  | "Confirmed"
  | "Assigned"
  | "Picked Up"
  | "In Transit"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

// Delivery options
export type DeliveryOption = "Standard" | "Express" | "Same Day";

// Shipment interface
export interface IShipment extends Document {
  trackingNumber: string;

  customer: mongoose.Types.ObjectId;
  assignedCourier?: mongoose.Types.ObjectId;

  senderName: string;
  senderPhone: string;
  senderAddress: string;

  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;

  parcelDescription: string;
  weight: number;
  category: string;

  deliveryOption: DeliveryOption;
  status: ShipmentStatus;

  createdAt: Date;
  updatedAt: Date;

  estimatedDeliveryDate: Date;
}

// Shipment schema
const shipmentSchema = new Schema<IShipment>(
  {
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
    },

    customer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedCourier: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    senderPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 15,
    },

    senderAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    recipientPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 15,
    },

    recipientAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    parcelDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    weight: {
      type: Number,
      required: true,
      min: 0.1,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    deliveryOption: {
      type: String,
      enum: ["Standard", "Express", "Same Day"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Assigned",
        "Picked Up",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      required: true,
      default: "Pending",
    },

    estimatedDeliveryDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Shipment = mongoose.model<IShipment>("Shipment", shipmentSchema);

export default Shipment;
