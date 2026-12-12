import { createServer } from "http";
import connectDB from "./config/db.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { authRoutes } from "./routes/auth.route.js";
import { messageRoutes } from "./routes/message.route.js";
import { initSocket } from "./socket/socket.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.get("/api/v1", (req, res) => {
  res.status(200).json({ message: "Server is Up and Running !" });
});

initSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
  connectDB();
});
