import { Request, Response } from "express";
import User, { UserRole } from "../models/User";
import Shipment from "../models/Shipment";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/authMiddleware";
import bcrypt from "bcryptjs";


// CREATE STAFF ACCOUNT
export const createStaffAccount = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      fullName,
      email,
      phone,
      password,
      role,
    }: {
      fullName: unknown;
      email: unknown;
      phone: unknown;
      password: unknown;
      role: unknown;
    } = req.body;

    // Validate required fields
    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof password !== "string" ||
      !password ||
      typeof role !== "string" ||
      !role.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Validate field lengths
    if (
      fullName.trim().length > 100 ||
      email.trim().length > 254 ||
      phone.trim().length > 15
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length",
      });
    }

    // Only dispatchers and couriers can be created here
    if (role !== "dispatcher" && role !== "courier") {
  return res.status(400).json({
    success: false,
    message: "Staff role must be dispatcher or courier",
  });
}

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create staff account
    const staff = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully`,
      staff: {
        _id: staff._id,
        fullName: staff.fullName,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        isActive: staff.isActive,
      },
    });
  } catch (error) {
    console.error("Create staff account error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create staff account",
    });
  }
};

// GET ALL USERS
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

// UPDATE USER ROLE
export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const allowedRoles = ["customer", "dispatcher", "courier", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    if (req.user?.id === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent removal of the last active administrator
    if (user.role === "admin" && role !== "admin" && user.isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot demote the last active administrator.",
        });
      }
    }

    // Update role and invalidate existing sessions if role changes
    if (user.role !== role) {
      user.role = role;
      user.tokenVersion += 1;
    }

    await user.save();
    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update user role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user role",
    });
  }
};

// ACTIVATE OR DEACTIVATE USER
export const updateUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid account status is required",
      });
    }

    if (req.user?.id === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deactivation of the last active administrator
    if (user.role === "admin" && !isActive && user.isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot deactivate the last active administrator.",
        });
      }
    }

    // Update account status and invalidate existing sessions
    if (user.isActive !== isActive) {
      user.isActive = isActive;
      user.tokenVersion += 1;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};

// ADMIN DASHBOARD STATISTICS
export const getAdminDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalCouriers,
      activeCouriers,
      totalShipments,
      pendingShipments,
      inTransitShipments,
      deliveredShipments,
      delayedShipments,
    ] = await Promise.all([
      User.countDocuments(),

      User.countDocuments({ role: "customer" }),

      User.countDocuments({ role: "courier" }),

      User.countDocuments({
        role: "courier",
        isActive: true,
      }),

      Shipment.countDocuments(),

      Shipment.countDocuments({
        status: "Pending",
      }),

      Shipment.countDocuments({
        status: "In Transit",
      }),

      Shipment.countDocuments({
        status: "Delivered",
      }),

      Shipment.countDocuments({
        estimatedDeliveryDate: { $lt: new Date() },
        status: {
          $nin: ["Delivered", "Cancelled"],
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalUsers,
        totalCustomers,
        totalCouriers,
        activeCouriers,
        totalShipments,
        pendingShipments,
        inTransitShipments,
        deliveredShipments,
        delayedShipments,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics",
    });
  }
};

// GET ALL SHIPMENTS
export const getAllShipments = async (req: Request, res: Response) => {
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

// GET ADMIN PROFILE
export const getAdminProfile = async (req: AuthRequest, res: Response) => {
  try {
    const admin = await User.findById(req.user?.id).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Administrator not found",
      });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Get admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve administrator profile",
    });
  }
};

// UPDATE ADMIN PROFILE
export const updateAdminProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "Authentication required",
  });
}
    const { fullName, email, phone } = req.body;

   if (
  typeof fullName !== "string" ||
  !fullName.trim() ||
  typeof email !== "string" ||
  !email.trim() ||
  typeof phone !== "string" ||
  !phone.trim()
) {
  return res.status(400).json({
    success: false,
    message: "Full name, email and phone are required",
  });
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email.trim())) {
  return res.status(400).json({
    success: false,
    message: "Please provide a valid email address",
  });
}

if (
  fullName.trim().length > 100 ||
  email.trim().length > 254 ||
  phone.trim().length > 15
) {
  return res.status(400).json({
    success: false,
    message: "One or more fields exceed the allowed length",
  });
}

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user?.id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email address is already in use",
      });
    }

    const admin = await User.findById(req.user?.id);

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({
        success: false,
        message: "Administrator not found",
      });
    }

    admin.fullName = String(fullName).trim();
    admin.email = normalizedEmail;
    admin.phone = String(phone).trim();

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Administrator profile updated successfully",
      admin: {
        _id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        isActive: admin.isActive,
      },
    });
  } catch (error) {
    console.error("Update admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update administrator profile",
    });
  }
};

// CHANGE ADMIN PASSWORD
export const changeAdminPassword = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      !newPassword ||
      typeof confirmPassword !== "string" ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match",
      });
    }

    const admin = await User.findById(req.user.id).select("+password");

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({
        success: false,
        message: "Administrator not found",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      admin.password,
    );

    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);

    // Invalidate all previously issued tokens
    admin.tokenVersion += 1;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change admin password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to change password",
    });
  }
};
