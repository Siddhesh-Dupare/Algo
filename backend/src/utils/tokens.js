import jwt from "jsonwebtoken";
import crypto from "crypto";
import "dotenv/config";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_ACCESS_TOKEN,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m" },
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      tokenVersion: user.tokenVersion || 0,
    },
    process.env.JWT_REFRESH_TOKEN,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d" },
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_TOKEN);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_TOKEN);
};

export const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const getRefreshToken = (request) => {
  return request.cookies?.refreshToken;
};
