import crypto from "crypto";
import bcrypt from "bcryptjs";
import Otp from "../models/Otp.model.js";
import User from "../models/User.model.js";
import { buildAuthResponse } from "../utils/authPayload.js";
import { sendOtpEmail } from "../utils/sendEmail.js";

export const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const hashOtp = (otp) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(String(otp))
    .digest("hex");

const safeCompareHex = (a, b) => {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const issueOtp = async ({ email, purpose, pendingUser }) => {
  const otp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await Otp.deleteMany({ email, purpose });
  await Otp.create({
    email,
    purpose,
    otpHash,
    pendingUser,
    expiresAt,
  });

  const delivery = await sendOtpEmail({ to: email, otp, purpose });
  const includeDevOtp =
    delivery.mode === "console" && process.env.NODE_ENV !== "production";

  return includeDevOtp ? { devOtp: delivery.devOtp } : {};
};

const verifyOtpRecord = async ({ email, purpose, otp }) => {
  const cleanOtp = String(otp || "").trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, status: 400, message: "Please enter a valid 6-digit OTP" };
  }

  const record = await Otp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!record || record.expiresAt < new Date()) {
    return {
      ok: false,
      status: 400,
      message: "OTP has expired or was not requested",
    };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await Otp.deleteOne({ _id: record._id });
    return {
      ok: false,
      status: 429,
      message: "Too many invalid attempts. Please request a new OTP.",
    };
  }

  const candidateHash = hashOtp(cleanOtp);
  if (!safeCompareHex(candidateHash, record.otpHash)) {
    record.attempts += 1;
    await record.save();
    return { ok: false, status: 400, message: "Invalid OTP code" };
  }

  return { ok: true, record };
};

export const sendSignupOtp = async (req, res) => {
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

    const extra = await issueOtp({
      email: normalizedEmail,
      purpose: "signup",
      pendingUser: {
        name: name.trim(),
        username: normalizedUsername,
        hashedPassword,
      },
    });

    res.status(200).json({
      requiresOtp: true,
      email: normalizedEmail,
      message: "Verification OTP sent to your email",
      ...extra,
    });
  } catch (error) {
    console.error("sendSignupOtp error:", error.message);
    res.status(500).json({ message: "Failed to send verification OTP" });
  }
};

export const verifySignupOtp = async (req, res) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    const { otp } = req.body;

    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const check = await verifyOtpRecord({
      email: normalizedEmail,
      purpose: "signup",
      otp,
    });
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }

    const { pendingUser } = check.record;
    if (!pendingUser?.name || !pendingUser?.username || !pendingUser?.hashedPassword) {
      return res.status(400).json({ message: "Signup session expired. Please register again." });
    }

    const conflict = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: pendingUser.username }],
    });
    if (conflict) {
      await Otp.deleteOne({ _id: check.record._id });
      return res
        .status(400)
        .json({ message: "Email or username is already registered" });
    }

    const user = await User.create({
      name: pendingUser.name,
      username: pendingUser.username,
      email: normalizedEmail,
      password: pendingUser.hashedPassword,
      authProvider: "local",
      isVerified: true,
    });

    await Otp.deleteMany({ email: normalizedEmail, purpose: "signup" });

    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    console.error("verifySignupOtp error:", error.message);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
};

export const resendSignupOtp = async (req, res) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const existing = await Otp.findOne({
      email: normalizedEmail,
      purpose: "signup",
    }).sort({ createdAt: -1 });

    if (!existing || !existing.pendingUser?.username) {
      return res.status(400).json({
        message: "No pending registration found. Please fill out the signup form again.",
      });
    }

    if (Date.now() - existing.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      return res
        .status(429)
        .json({ message: "Please wait 30 seconds before requesting another OTP." });
    }

    const extra = await issueOtp({
      email: normalizedEmail,
      purpose: "signup",
      pendingUser: existing.pendingUser,
    });

    res.status(200).json({
      email: normalizedEmail,
      message: "A new verification OTP has been sent",
      ...extra,
    });
  } catch (error) {
    console.error("resendSignupOtp error:", error.message);
    res.status(500).json({ message: "Failed to resend OTP" });
  }
};

export const sendLoginOtp = async (req, res) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: "No account found with that email" });
    }

    const existing = await Otp.findOne({
      email: normalizedEmail,
      purpose: "login",
    }).sort({ createdAt: -1 });

    if (existing && Date.now() - existing.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      return res
        .status(429)
        .json({ message: "Please wait 30 seconds before requesting another OTP." });
    }

    const extra = await issueOtp({
      email: normalizedEmail,
      purpose: "login",
    });

    res.status(200).json({
      email: normalizedEmail,
      message: "Login OTP sent to your email",
      ...extra,
    });
  } catch (error) {
    console.error("sendLoginOtp error:", error.message);
    res.status(500).json({ message: "Failed to send login OTP" });
  }
};

export const verifyLoginOtp = async (req, res) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    const { otp } = req.body;

    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const check = await verifyOtpRecord({
      email: normalizedEmail,
      purpose: "login",
      otp,
    });
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.isVerified) {
      user.isVerified = true;
      await user.save();
    }

    await Otp.deleteMany({ email: normalizedEmail, purpose: "login" });

    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    console.error("verifyLoginOtp error:", error.message);
    res.status(500).json({ message: "Failed to verify login OTP" });
  }
};
