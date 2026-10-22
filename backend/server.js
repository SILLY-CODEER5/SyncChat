import connectDB from "./config/db.js";
import express from "express";
import dotenv from "dotenv";

dotenv.config()

const app = express();
const PORT = process.env.PORT || 5000;

app.get('/api/v1', (req, res) => {
    res.json({ "status": 200, "message": "Server is Up and Running !" });
});

app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`);
    connectDB();
});