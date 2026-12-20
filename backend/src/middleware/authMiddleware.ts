import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User, { UserRole } from "../models/User";

// Extend Express Request interface
export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
  };
}

// Protect routes
const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    let token: string | undefined;

    // Get token from Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Check token existence
    if (!token) {
      res.status(401).json({
        success: false,
        message: "Not authorized. No token provided.",
      });
      return;
    }

    // Verify token
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, secret);

    // Validate token structure and user ID
if (
  typeof decoded !== "object" ||
  decoded === null ||
  typeof decoded.userId !== "string" ||
  !mongoose.isValidObjectId(decoded.userId) ||
  typeof decoded.tokenVersion !== "number"
) {
  res.status(401).json({
    success: false,
    message: "Invalid authentication token.",
  });
  return;
}

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.userId !== "string" ||
      !mongoose.isValidObjectId(decoded.userId)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    // Find user in database
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User account not found",
      });
      return;
    }

    // Check token version
if (decoded.tokenVersion !== user.tokenVersion) {
  res.status(401).json({
    success: false,
    message: "Session expired. Please log in again.",
  });
  return;
}

    // Check account status
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
      return;
    }

    // Attach authenticated user to request
    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Not authorized. Invalid or expired token.",
    });
  }
};

export default protect;
