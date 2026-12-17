import express from "express";
import "dotenv/config";

import authRouter from "./routes/auth.route.js";

const server = express();
server.use(express.json());
server.use("/api/auth", authRouter);

export async function startServer() {
  const PORT = process.env.PORT;
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
  return server;
}

startServer();

export default server;
