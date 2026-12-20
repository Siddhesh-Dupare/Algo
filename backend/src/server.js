import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import logger from "./logger.js";
import { pathToFileURL } from "node:url";
import "dotenv/config";

import authRouter from "./routes/auth.route.js";
import generateRouter from "./routes/generate.route.js";
import { ConnectDB } from "./db/db.js";

export function createApp() {
  const app = express();
  app.use(
    cors({
      origin: "http://localhost:3000",
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    }),
  );

  app.use(cookieParser());
  app.use(express.json());

  app.use("/api/auth", authRouter);
  app.use("/api", generateRouter);

  app.use((err, req, res, next) => {
    logger.error(err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  });

  return app;
}

export async function startServer() {
  await ConnectDB();
  const PORT = process.env.PORT || 3001;
  return createApp().listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
  });
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  startServer().catch((error) => {
    logger.error(error);
    process.exit(1);
  });
}

export default createApp();
