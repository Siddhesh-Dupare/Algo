import Router from "express";
import { generate_json } from "../controller/generate.controller.js";

const router = Router();

router.use("/generate", generate_json);

export default router;
