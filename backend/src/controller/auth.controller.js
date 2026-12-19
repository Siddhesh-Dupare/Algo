import { z } from "zod";
import bcrypt from "bcrypt";

import User from "../model/user.model.js";
import { signupSchema, signinSchema } from "../schema/auth.schema.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";
import {
  setAuthCookies,
  getRefreshToken,
  clearAuthCookies,
} from "../utils/cookies.js";
import logger from "../logger.js";

export const refresh = async (request, response) => {
  try {
    const incomingRefreshToken = getRefreshToken(request);
    if (!incomingRefreshToken) {
      return response.status(401).json({
        success: false,
        message: "No refresh token",
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(incomingRefreshToken);
    } catch (error) {
      logger.error(`Cannot decode refresh token ${error}`);
      return response.status(403).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const user = await User.findById(decoded.userId).select("+refreshToken");
    if (!user || !user.refreshToken) {
      return response.status(403).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const isValid = await bcrypt.compare(
      incomingRefreshToken,
      user.refreshToken,
    );
    if (!isValid) {
      user.refreshToken = null;
      await user.save();
      return response.status(403).json({
        success: false,
        message: "Token reuse detected",
      });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = await bcrypt.hash(newRefreshToken, 12);
    await user.save();

    setAuthCookies(response, newAccessToken, newRefreshToken);

    return response.status(200).json({
      success: true,
      message: "Tokens refreshed",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error(`Refresh token error ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const signup = async (request, response) => {
  try {
    const result = signupSchema.safeParse(request.body);

    if (!result.success) {
      return response.status(400).json({
        success: false,
        message: "validation failed",
        errors: z.treeifyError(result.error),
      });
    }

    const { fullName, email, password } = result.data;

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return response.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "user",
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();
    setAuthCookies(response, accessToken, refreshToken);

    response.status(200).json({
      success: true,
      message: "Account created",
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error(`Signup controller failed ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
      errors: error.message,
    });
  }
};

export const signin = async (request, response) => {
  try {
    const result = signinSchema.safeParse(request.body);
    if (!result.success) {
      return response.status(400).json({
        success: false,
        message: "Validation failed",
        errors: z.treeifyError(result.error),
      });
    }

    const { email, password } = result.data;
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return response.status(401).json({
        success: false,
        message: "Email does not exists",
      });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return response.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();

    setAuthCookies(response, accessToken, refreshToken);

    return response.status(200).json({
      success: true,
      message: "Login Successfull",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error(`Failed to signin user ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
      errors: error.message,
    });
  }
};

export const signout = async (request, response) => {
  try {
    const incomingRefreshToken = getRefreshToken(request);
    if (incomingRefreshToken) {
      const decoded = verifyRefreshToken(incomingRefreshToken);
      if (decoded?.userId) {
        await User.findByIdAndUpdate(decoded.userId, { refreshToken: null });
      }
    }

    clearAuthCookies(response);
    return response.status(200).json({
      success: true,
      message: "Logged out",
    });
  } catch {
    clearAuthCookies(response);
    return response.status(200).json({
      success: true,
      message: "Logged out",
    });
  }
};

export const getProfile = async (request, response) => {
  try {
    const user = await User.findById(request.user.userId).select("-password");

    if (!user) {
      return response.status(404).json({
        success: false,
        message: "User is not found",
      });
    }

    return response.status(200).json({
      success: true,
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error(`Failed to get profile ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
