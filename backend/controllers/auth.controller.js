import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.model.js";
import { emitToUser, getOnlineUserIds } from "../socket/socket.js";
import { buildAuthResponse } from "../utils/authPayload.js";

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

const register = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    const normalizedUsername = username?.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name?.trim() || !normalizedUsername || !normalizedEmail || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!USERNAME_REGEX.test(normalizedUsername)) {
      return res.status(400).json({
        message:
          "Username must be 3-24 characters and contain only letters, numbers, or underscores",
      });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: "Email is already registered" });
    }
    const existingUsername = await User.findOne({ username: normalizedUsername });
    if (existingUsername) {
      return res.status(400).json({ message: "Username is already taken" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });
    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    console.error("Register Error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "All Fields are required" });
    }
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google Sign-In or Email OTP",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id)
      .populate("friends", "-password")
      .select("friends");
    res.status(200).json(currentUser?.friends || []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const searchUsers = async (req, res) => {
  try {
    const rawQuery = (req.query.q || "").trim();
    const cleanQuery = rawQuery.replace(/^@+/, "");
    const onlineOnly = req.query.onlineOnly === "true";

    const filter = { _id: { $ne: req.user._id } };

    if (onlineOnly) {
      const onlineIds = getOnlineUserIds().filter(
        (id) => id !== req.user._id.toString()
      );
      filter._id = { $in: onlineIds };
    }

    if (cleanQuery) {
      const safeRegex = new RegExp(escapeRegex(cleanQuery), "i");
      filter.$or = [
        { username: safeRegex },
        { name: safeRegex },
        { email: safeRegex },
      ];
    }

    const users = await User.find(filter)
      .select("-password -friends")
      .sort({ username: 1, name: 1 })
      .limit(20);

    res.status(200).json(users);
  } catch (error) {
    console.error("searchUsers error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const addFriend = async (req, res) => {
  try {
    const targetId = req.params.id;
    const currentUserId = req.user._id.toString();

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (targetId === currentUserId) {
      return res.status(400).json({ message: "You cannot add yourself as a friend" });
    }

    const targetUser = await User.findById(targetId).select("-password -friends");
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await Promise.all([
      User.findByIdAndUpdate(currentUserId, { $addToSet: { friends: targetId } }),
      User.findByIdAndUpdate(targetId, { $addToSet: { friends: currentUserId } }),
    ]);

    const currentUserPayload = {
      _id: req.user._id,
      name: req.user.name,
      username: req.user.username,
      email: req.user.email,
      avatar: req.user.avatar,
    };
    emitToUser(targetId, "friend_added", currentUserPayload);

    res.status(200).json(targetUser);
  } catch (error) {
    console.error("addFriend error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const getProfile = async (req, res) => {
  res.status(200).json(req.user);
};

const isSafeAvatarUrl = (url) => {
  if (!url) return true;
  return /^https?:\/\//i.test(url);
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { name, username, email, avatar } = req.body;

    const updates = {};

    if (typeof name === "string") {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      updates.name = trimmedName;
    }

    if (typeof username === "string") {
      const normalizedUsername = username.trim().toLowerCase();
      if (!USERNAME_REGEX.test(normalizedUsername)) {
        return res.status(400).json({
          message:
            "Username must be 3-24 characters and contain only letters, numbers, or underscores",
        });
      }
      const taken = await User.findOne({
        username: normalizedUsername,
        _id: { $ne: userId },
      });
      if (taken) {
        return res.status(400).json({ message: "Username is already taken" });
      }
      updates.username = normalizedUsername;
    }

    if (typeof email === "string") {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ message: "Please provide a valid email" });
      }
      const taken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: userId },
      });
      if (taken) {
        return res.status(400).json({ message: "Email is already registered" });
      }
      updates.email = normalizedEmail;
    }

    if (typeof avatar === "string") {
      const trimmedAvatar = avatar.trim();
      if (!isSafeAvatarUrl(trimmedAvatar)) {
        return res
          .status(400)
          .json({ message: "Avatar URL must start with http:// or https://" });
      }
      if (trimmedAvatar) {
        updates.avatar = trimmedAvatar;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid profile changes provided" });
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password -friends");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("updateProfile error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export {
  register,
  login,
  getProfile,
  updateProfile,
  getUsers,
  searchUsers,
  addFriend,
};
