import { Router } from "express";

import { signup, signin, getProfile } from "../controller/auth.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.get("/profile", authenticateToken, getProfile);

export default router;
