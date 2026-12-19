import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";

import authRouter from "./routes/auth.route.js";
import generateRouter from "./routes/generate.route.js";

const server = express();
server.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

server.use(cookieParser());
server.use(express.json());
server.use("/api/auth", authRouter);
server.use("/api", generateRouter);

export async function startServer() {
  const PORT = process.env.PORT;
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
  return server;
}

startServer();

export default server;
