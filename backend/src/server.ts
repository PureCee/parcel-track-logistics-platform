import dotenv from "dotenv";
import app from "./app";
import connectDB from "./config/db";
import validateEnv from "./config/validateEnv";

dotenv.config();

validateEnv();

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`ParcelTrack server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();