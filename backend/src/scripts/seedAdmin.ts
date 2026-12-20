import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import connectDB from "../config/db";
import User from "../models/User";

dotenv.config();

const seedAdmin = async (): Promise<void> => {
  try {
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PASSWORD,
      ADMIN_PHONE,
    } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_PHONE) {
      throw new Error(
        "Missing admin credentials. Check ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_PHONE in .env."
      );
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    await connectDB();

    const existingAdmin = await User.findOne({
      role: "admin",
    });

    if (existingAdmin) {
      console.log("An administrator account already exists.");
      return;
    }

    const emailExists = await User.findOne({
      email: ADMIN_EMAIL.toLowerCase(),
    });

    if (emailExists) {
      throw new Error(
        "This email already belongs to another account. Use a different admin email."
      );
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 8);

    const admin = await User.create({
      fullName: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      phone: ADMIN_PHONE,
      role: "admin",
      isActive: true,
    });

    console.log("Administrator created successfully.");
    console.log(`Admin email: ${admin.email}`);

  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  }
};

seedAdmin();