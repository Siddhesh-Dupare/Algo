import { Router } from "express";

import { signup, signin } from "../controller/auth.controller.js";

const router = Router();

router.use("/signup", signup);
router.use("/signin", signin);

export default router;
