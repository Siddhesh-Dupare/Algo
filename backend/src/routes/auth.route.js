import { Router } from "express";

import {
  signup,
  signin,
  getProfile,
  signout,
  refresh,
  verifyEmail,
  resendVerification,
  googleAuth,
  googleCallbackAuth,
} from "../controller/auth.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/refresh", refresh);
router.post("/logout", signout);
router.get("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerification);
router.get("/profile", authenticateToken, getProfile);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallbackAuth);

export default router;
