import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    roomId: { 
      type: String, 
      required: true, 
      index: true 
    },
    senderId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    receiverId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    text: { 
      type: String, 
      required: true, 
      trim: true 
    },
  },
  { timestamps: true }
);

// Compound Index: Optimizes fetching historical chat messages ordered by time
messageSchema.index({ roomId: 1, createdAt: -1 });

export default mongoose.model("Message", messageSchema);