import mongoose, { Document, Schema } from "mongoose";

// Define user roles
export type UserRole = "customer" | "dispatcher" | "courier" | "admin";

// Define user structure
export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  tokenVersion: number;
}

// Create user schema
const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 15,
    },
    role: {
      type: String,
      enum: ["customer", "dispatcher", "courier", "admin"],
      required: true,
      default: "customer",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
  type: Number,
  default: 0,
},
  },
  {
    timestamps: true,
  },
);

// Create User model
const User = mongoose.model<IUser>("User", userSchema);

export default User;
