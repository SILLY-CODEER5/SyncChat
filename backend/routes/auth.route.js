import express from "express";
import {
  login,
  getProfile,
  updateProfile,
  getUsers,
  searchUsers,
  addFriend,
} from "../controllers/auth.controller.js";
import {
  sendSignupOtp,
  verifySignupOtp,
  resendSignupOtp,
  sendLoginOtp,
  verifyLoginOtp,
} from "../controllers/otp.controller.js";
import {
  googleAuthRedirect,
  googleAuthCallback,
  exchangeOAuthCode,
} from "../controllers/oauth.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Signup with Email OTP verification
router.post("/register", sendSignupOtp);
router.post("/verify-signup-otp", verifySignupOtp);
router.post("/resend-signup-otp", resendSignupOtp);

// Password & Passwordless OTP Login
router.post("/login", login);
router.post("/login-otp/send", sendLoginOtp);
router.post("/login-otp/verify", verifyLoginOtp);

// Google OAuth 2.0
router.get("/google", googleAuthRedirect);
router.get("/google/callback", googleAuthCallback);
router.post("/oauth/exchange", exchangeOAuthCode);

// Profile & Friends
router.get("/profile", protectRoute, getProfile);
router.put("/profile", protectRoute, updateProfile);
router.get("/users", protectRoute, getUsers);
router.get("/users/search", protectRoute, searchUsers);
router.post("/friends/:id", protectRoute, addFriend);

export { router as authRoutes };
