import jwt from "jsonwebtoken";
import User from "../models/User.model.js";

/**
 * Verifies the JWT sent in the Socket.io handshake and attaches the user record to socket.user.
 */
export const socketAuthMiddleware = async (socket, next) => {
  try {
    const authHeader = socket.handshake.headers?.authorization;
    const headerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;
    const token = socket.handshake.auth?.token || headerToken;

    if (!token) {
      return next(new Error("Authentication failed: No token provided"));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next(new Error("Authentication failed: Invalid token"));
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(new Error("Authentication failed: User not found"));
    }

    socket.user = user;
    next();
  } catch (error) {
    console.error("Socket auth error:", error.message);
    next(new Error("Authentication failed: Server error"));
  }
};
