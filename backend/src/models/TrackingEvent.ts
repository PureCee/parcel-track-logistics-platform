import mongoose, { Document, Schema } from "mongoose";
import { ShipmentStatus } from "./Shipment";

export interface ITrackingEvent extends Document {
  shipment: mongoose.Types.ObjectId;
  status: ShipmentStatus;
  description: string;
  updatedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const trackingEventSchema = new Schema<ITrackingEvent>(
  {
    shipment: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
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
    },

    description: {
  type: String,
  required: true,
  trim: true,
  maxlength: 500,
},

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const TrackingEvent = mongoose.model<ITrackingEvent>(
  "TrackingEvent",
  trackingEventSchema
);

export default TrackingEvent;