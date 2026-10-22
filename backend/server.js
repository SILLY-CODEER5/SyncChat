import connectDB from "./config/db.js";
import express from "express";
import dotenv from "dotenv";
import { authRoutes } from "./routes/auth.route.js";
import { messageRoutes } from "./routes/message.route.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.get("/api/v1", (req, res) => {
  res.status(200).json({ message: "Server is Up and Running !" });
});

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
  connectDB();
});
