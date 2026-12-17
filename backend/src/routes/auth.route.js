import { Router } from "express";

import { signup } from "../controller/auth.controller.js";

const router = Router();

router.use("/signup", signup);

export default router;
