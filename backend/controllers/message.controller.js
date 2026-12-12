import Message from "../models/Message.model.js";
import { getIO } from "../socket/socket.js";

// @desc    Get conversation history between logged-in user and another user
// @route   GET /api/messages/:id
const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user._id.toString();
    const receiverId = req.params.id;
    const roomId = [currentUserId, receiverId].sort().join("_");
    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// @desc    Send a message
// @route   POST /api/messages/send/:id
const sendMessage = async (req, res) => {
  try {
    const text = req.body.text || req.body.message;
    const receiverId = req.params.id;
    const senderId = req.user._id.toString();
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }
    const roomId = [senderId, receiverId].sort().join("_");
    const newMessage = await Message.create({
      senderId,
      receiverId,
      roomId,
      text: text.trim(),
    });
    const io = getIO();
    if (io) {
      io.to(roomId).emit("receive_message", newMessage);
    }
    res.status(201).json(newMessage);
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export { getMessages, sendMessage };
