import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";


import authRoutes from "./routes/authRoutes";
import shipmentRoutes from "./routes/shipmentRoutes";
import dispatcherRoutes from "./routes/dispatcherRoutes";
import courierRoutes from "./routes/courierRoutes";
import adminRoutes from "./routes/adminRoutes";
import errorMiddleware from "./middleware/errorMiddleware.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";




// Initialize Express
const app = express();

// Middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  })
);

app.use(morgan("dev"));


// Authentication routes
app.use("/api/auth", authRoutes);

// Shipment routes
app.use("/api/shipments", shipmentRoutes);

// Dispatcher routes
app.use("/api/dispatcher", dispatcherRoutes);

// Courier routes
app.use("/api/courier", courierRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);


// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to ParcelTrack API",
  });
});

// Handle unknown routes
app.use(notFoundMiddleware);

// Handle application errors
app.use(errorMiddleware);


export default app;