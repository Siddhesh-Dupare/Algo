import jwt from "jsonwebtoken";
import logger from "../logger.js";
import "dotenv/config";

export function authenticateToken(request, response, next) {
  try {
    if (!process.env.JWT_ACCESS_TOKEN) {
      throw new Error("JWT token is not configured");
    }

    const token = request.cookies?.accessToken;

    if (!token) {
      return response.status(401).json({
        success: false,
        message: "Access denied. No token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_TOKEN);
    request.user = decoded;
    next();
  } catch (error) {
    logger.error(`Failed at authentication of token ${error}`);

    return response.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
