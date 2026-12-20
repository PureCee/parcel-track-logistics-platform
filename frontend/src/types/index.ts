export type UserRole =
  | "customer"
  | "dispatcher"
  | "courier"
  | "admin";

export interface User {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export type ShipmentStatus =
  | "Pending"
  | "Confirmed"
  | "Assigned"
  | "Picked Up"
  | "In Transit"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type DeliveryOption =
  | "Standard"
  | "Express"
  | "Same Day";

export interface Shipment {
  _id: string;
  trackingNumber: string;
  customer: string;
  assignedCourier?: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderCity: string;
  
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientCity: string;
  parcelDescription: string;
  weight: number;
  category: string;
  deliveryOption: DeliveryOption;
  status: ShipmentStatus;
  estimatedDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
}