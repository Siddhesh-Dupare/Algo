import jwt from "jsonwebtoken";
import "dotenv/config";

function getCookies(request, name) {
  const cookies = request.headers.cookie?.split(";") ?? [];

  for (const cookie of cookies) {
    const [key, ...valueParts] = cookie.trim().split("=");

    if (key === name) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return undefined;
}

export function authenticateToken(request, response, next) {
  try {
    if (!process.env.JWT_ACCESS_TOKEN) {
      throw new Error("JWT token is not configured");
    }

    const token = getCookies(request, "accessToken");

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
    console.log(`Failed at authentication of token ${error}`);

    return response.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
