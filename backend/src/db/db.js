import mongoose from "mongoose";
import logger from "../logger.js";
import "dotenv/config";

export async function ConnectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    logger.info("MongoDB Connected Successfully");
  } catch (error) {
    logger.error(`MongoDB Connection Failed: ${error}`);
    throw error;
  }
}
