import { create } from "zustand";
import axiosInstance from "../lib/axios";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const persistSession = (data, set) => {
  const { token, ...user } = data;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  set({ authUser: user, token, authError: null });
};

const extractError = (error, fallback) =>
  error.response?.data?.message || fallback;

export const useAuthStore = create((set) => ({
  authUser: readStoredUser(),
  token: localStorage.getItem("token") || null,
  isRegistering: false,
  isLoggingIn: false,
  isSendingOtp: false,
  isVerifyingOtp: false,
  isUpdatingProfile: false,
  authError: null,
  profileError: null,

  clearError: () => set({ authError: null }),
  clearProfileError: () => set({ profileError: null }),

  register: async ({ name, username, email, password }) => {
    set({ isRegistering: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/register", {
        name,
        username,
        email,
        password,
      });
      return {
        ok: true,
        email: res.data.email,
        devOtp: res.data.devOtp || null,
      };
    } catch (error) {
      set({
        authError: extractError(error, "Registration failed. Please try again."),
      });
      return { ok: false };
    } finally {
      set({ isRegistering: false });
    }
  },

  verifySignupOtp: async ({ email, otp }) => {
    set({ isVerifyingOtp: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/verify-signup-otp", {
        email,
        otp,
      });
      persistSession(res.data, set);
      return true;
    } catch (error) {
      set({ authError: extractError(error, "OTP verification failed.") });
      return false;
    } finally {
      set({ isVerifyingOtp: false });
    }
  },

  resendSignupOtp: async (email) => {
    set({ isSendingOtp: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/resend-signup-otp", {
        email,
      });
      return { ok: true, devOtp: res.data.devOtp || null };
    } catch (error) {
      set({ authError: extractError(error, "Failed to resend OTP.") });
      return { ok: false };
    } finally {
      set({ isSendingOtp: false });
    }
  },

  login: async ({ email, password }) => {
    set({ isLoggingIn: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/login", {
        email,
        password,
      });
      persistSession(res.data, set);
      return true;
    } catch (error) {
      set({
        authError: extractError(
          error,
          "Login failed. Please check your credentials."
        ),
      });
      return false;
    } finally {
      set({ isLoggingIn: false });
    }
  },

  sendLoginOtp: async (email) => {
    set({ isSendingOtp: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/login-otp/send", {
        email,
      });
      return {
        ok: true,
        email: res.data.email,
        devOtp: res.data.devOtp || null,
      };
    } catch (error) {
      set({ authError: extractError(error, "Failed to send login OTP.") });
      return { ok: false };
    } finally {
      set({ isSendingOtp: false });
    }
  },

  verifyLoginOtp: async ({ email, otp }) => {
    set({ isVerifyingOtp: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/login-otp/verify", {
        email,
        otp,
      });
      persistSession(res.data, set);
      return true;
    } catch (error) {
      set({ authError: extractError(error, "Invalid or expired OTP.") });
      return false;
    } finally {
      set({ isVerifyingOtp: false });
    }
  },

  exchangeOAuthCode: async (code) => {
    set({ isLoggingIn: true, authError: null });
    try {
      const res = await axiosInstance.post("/api/auth/oauth/exchange", { code });
      persistSession(res.data, set);
      return { ok: true };
    } catch (error) {
      const message = extractError(error, "Google sign-in failed.");
      set({ authError: message });
      return { ok: false, message };
    } finally {
      set({ isLoggingIn: false });
    }
  },

  updateProfile: async (updates) => {
    set({ isUpdatingProfile: true, profileError: null });
    try {
      const res = await axiosInstance.put("/api/auth/profile", updates);
      localStorage.setItem("user", JSON.stringify(res.data));
      set({ authUser: res.data });
      return true;
    } catch (error) {
      set({
        profileError: extractError(error, "Failed to update profile."),
      });
      return false;
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({
      authUser: null,
      token: null,
      authError: null,
      profileError: null,
    });
  },
}));
