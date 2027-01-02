import { z } from "zod";
import bcrypt from "bcrypt";

import User from "../model/user.model.js";
import { signupSchema, signinSchema } from "../schema/auth.schema.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateVerificationToken,
  hashToken,
  getRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookies.js";
import logger from "../logger.js";
import { sendVerificationEmail } from "../utils/email.js";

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

    const verificationToken = generateVerificationToken();
    const hashedVerificationToken = hashToken(verificationToken);
    const verificationExpires = Date.now() + 60 * 60 * 1000; // 1 hour

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "user",
      isVerified: false,
      emailVerificationToken: hashedVerificationToken,
      emailVerificationExpires: verificationExpires,
    });

    if (process.env.NODE_ENV === "test") {
      sendVerificationEmail(email, verificationToken).catch(
        logger.error("Verification email failed: ", console.error),
      );
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();
    setAuthCookies(response, accessToken, refreshToken);

    response.status(201).json({
      success: true,
      message: "Account created. Verification email sent",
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

    if (!user.isVerified) {
      return response.status(403).json({
        success: false,
        message: "Email not verified",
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

export const verifyEmail = async (request, response) => {
  try {
    const { token } = request.query;
    if (!token) {
      return response.status(400).json({
        success: false,
        message: "Token required",
      });
    }

    const hashedToken = hashToken(token);
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return response.status(400).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    ((user.isVerified = true), (user.emailVerificationToken = null));
    user.emailVerificationExpires = null;
    await user.save();

    return response.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    logger.error(`Email verification failed ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server failed",
    });
  }
};

export const resendVerification = async (request, response) => {
  try {
    const { email } = request.body;
    const user = await User.findOne({ email });

    if (!user || user.isVerified) {
      return response.status(400).json({
        success: false,
        message: "Invalid request",
      });
    }

    const verificationToken = generateVerificationToken();
    user.emailVerificationToken = hashToken(verificationToken);
    user.emailVerificationExpires = Date.now() + 60 * 60 * 1000;

    await sendVerificationEmail(email, verificationToken);

    return response.status(200).json({
      success: true,
      message: "Verification email send",
    });
  } catch (error) {
    logger.error(`Failed to sent verification email ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const googleAuth = async (request, response) => {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
  });

  response.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  );
};

export const googleCallbackAuth = async (request, response) => {
  const { code } = request.query;

  if (!code) {
    return response.redirect("http://localhost:3000/login?error=no_code");
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error(
        `Google token exchange failed (${tokenResponse.status}): ${
          tokenData.error_description ?? tokenData.error ?? "no access token"
        }`,
      );
    }

    const userResponse = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      },
    );

    const googleUser = await userResponse.json();
    if (
      !userResponse.ok ||
      !googleUser.email ||
      !googleUser.name ||
      googleUser.verified_email !== true
    ) {
      throw new Error(
        `Google user-info request failed (${userResponse.status})`,
      );
    }

    let user = await User.findOne({ email: googleUser.email });

    if (!user) {
      user = await User.create({
        fullName: googleUser.name,
        email: googleUser.email,
        authProvider: "google",
        isVerified: true,
      });
    }

    logger.info("The function after user came here");

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();
    setAuthCookies(response, accessToken, refreshToken);

    response.redirect(`http://localhost:3000/dashboard`);
  } catch (error) {
    logger.error(`Google OAuth Failed ${error}`);

    response.redirect(`http://localhost:3000/login?error=oauth_failed`);
  }
};
