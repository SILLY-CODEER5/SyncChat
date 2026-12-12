import { Server } from "socket.io";
import Message from "../models/Message.model.js";
import { socketAuthMiddleware } from "../middlewares/socket.middleware.js";

// Maps userId -> Set of active socket IDs (supports multiple tabs/sessions per user)
const userSocketMap = new Map();
let ioInstance = null;

/**
 * Computes the deterministic direct-message room ID for two users.
 */
const buildRoomId = (userA, userB) => [userA, userB].sort().join("_");

/**
 * Extracts a roomId string from either a string payload or an object `{ roomId }`.
 */
const extractRoomId = (payload) => {
  if (typeof payload === "string") return payload;
  if (payload && typeof payload.roomId === "string") return payload.roomId;
  return null;
};

/**
 * Initializes the Socket.io server, attaches auth middleware, and registers room/message handlers.
 */
export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  ioInstance = io;
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    if (!userSocketMap.has(userId)) {
      userSocketMap.set(userId, new Set());
    }
    userSocketMap.get(userId).add(socket.id);

    io.emit("get_online_users", Array.from(userSocketMap.keys()));

    socket.on("join_room", (payload) => {
      const roomId = extractRoomId(payload);
      if (!roomId || !roomId.split("_").includes(userId)) return;
      socket.join(roomId);
    });

    socket.on("leave_room", (payload) => {
      const roomId = extractRoomId(payload);
      if (!roomId) return;
      socket.leave(roomId);
    });

    socket.on("send_message", async ({ receiverId, text } = {}, ack) => {
      try {
        if (!receiverId || typeof text !== "string" || !text.trim()) {
          if (typeof ack === "function") {
            ack({ status: "error", message: "receiverId and non-empty text are required" });
          }
          return;
        }

        const roomId = buildRoomId(userId, receiverId.toString());
        const newMessage = await Message.create({
          roomId,
          senderId: userId,
          receiverId,
          text: text.trim(),
        });

        io.to(roomId).emit("receive_message", newMessage);

        if (typeof ack === "function") {
          ack({ status: "ok", message: newMessage });
        }
      } catch (error) {
        console.error("Socket send_message error:", error);
        if (typeof ack === "function") {
          ack({ status: "error", message: "Failed to send message" });
        }
      }
    });

    socket.on("typing", ({ roomId, senderName } = {}) => {
      if (!roomId || !roomId.split("_").includes(userId)) return;
      socket.to(roomId).emit("user_typing", {
        roomId,
        senderId: userId,
        senderName: senderName || socket.user.name,
      });
    });

    socket.on("stop_typing", ({ roomId } = {}) => {
      if (!roomId || !roomId.split("_").includes(userId)) return;
      socket.to(roomId).emit("user_stop_typing", {
        roomId,
        senderId: userId,
      });
    });

    socket.on("disconnect", () => {
      const sockets = userSocketMap.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSocketMap.delete(userId);
        }
      }
      io.emit("get_online_users", Array.from(userSocketMap.keys()));
    });
  });

  return io;
};

/**
 * Returns the initialized Socket.io server instance, if available.
 */
export const getIO = () => ioInstance;

/**
 * Returns the array of currently connected (online) user IDs.
 */
export const getOnlineUserIds = () => Array.from(userSocketMap.keys());

/**
 * Emits an event to all active sockets belonging to a specific user.
 */
export const emitToUser = (userId, event, payload) => {
  if (!ioInstance) return;
  const sockets = userSocketMap.get(userId?.toString());
  if (!sockets) return;
  for (const socketId of sockets) {
    ioInstance.to(socketId).emit(event, payload);
  }
};
