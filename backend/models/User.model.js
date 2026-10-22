import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true,
      index: true 
    },
    password: { 
      type: String, 
      required: true, 
      minlength: 6 
    },
    avatar: { 
      type: String, 
      default: function() {
        return `https://api.dicebear.com/7.x/bottts/svg?seed=${this.name}`;
      }
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);