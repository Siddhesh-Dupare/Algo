import { Router } from "express";

import { generator } from "../controller/generator.controller.js";

const router = Router();

router.post("/trace", generator);

export default router;
