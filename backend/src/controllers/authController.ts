import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User";

// Generate JWT token
const generateToken = (
  userId: string,
  role: string,
  tokenVersion: number
): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    { userId, role, tokenVersion },
    secret,
    {
      expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as jwt.SignOptions["expiresIn"],
    }
  );
};

// CUSTOMER REGISTRATION
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, phone } = req.body;

    // Validate required fields
if (
  typeof fullName !== "string" ||
  !fullName.trim() ||
  typeof email !== "string" ||
  !email.trim() ||
  typeof password !== "string" ||
  !password ||
  typeof phone !== "string" ||
  !phone.trim()
) {
  return res.status(400).json({
    success: false,
    message: "Please provide all required fields",
  });
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email.trim())) {
  return res.status(400).json({
    success: false,
    message: "Please provide a valid email address",
  });
}

    // Validate password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create customer account
    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone,
      role: "customer",
    });

    // Generate token
    const token = generateToken(
  user._id.toString(),
  user.role,
  user.tokenVersion
);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
  console.error("Registration error:", error);

  // Handle duplicate email
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    return res.status(409).json({
      success: false,
      message: "Email already registered",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error during registration",
  });
}
};


// USER LOGIN
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
   if (
  typeof email !== "string" ||
  !email.trim() ||
  typeof password !== "string" ||
  !password
) {
  return res.status(400).json({
    success: false,
    message: "Email and password are required",
  });
}

    // Find user and include password
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check account status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate token
    const token = generateToken(
  user._id.toString(),
  user.role,
  user.tokenVersion
);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};