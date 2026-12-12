import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.model.js";
import { buildAuthResponse } from "../utils/authPayload.js";

const oauthStates = new Map();
const oauthExchangeCodes = new Map();

const STATE_TTL_MS = 5 * 60 * 1000;
const CODE_TTL_MS = 60 * 1000;

const pruneExpired = (map) => {
  const now = Date.now();
  for (const [key, entry] of map.entries()) {
    if (entry.expiresAt <= now) {
      map.delete(key);
    }
  }
};

const getGoogleConfig = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const port = process.env.PORT || 5000;
  const callbackUrl =
    process.env.GOOGLE_CALLBACK_URL ||
    `http://localhost:${port}/api/auth/google/callback`;
  return { clientId, clientSecret, callbackUrl };
};

const getClientUrl = () => process.env.CLIENT_URL || "http://localhost:5173";

const generateUniqueUsername = async (name, email) => {
  const rawBase = (email?.split("@")[0] || name || "user")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");
  const base = rawBase.length >= 3 ? rawBase.slice(0, 18) : `user_${rawBase}`;

  if (!(await User.exists({ username: base }))) {
    return base;
  }

  for (let i = 0; i < 6; i += 1) {
    const suffix = crypto.randomBytes(2).toString("hex");
    const candidate = `${base.slice(0, 19)}_${suffix}`;
    if (!(await User.exists({ username: candidate }))) {
      return candidate;
    }
  }

  return `user_${crypto.randomBytes(4).toString("hex")}`;
};

export const googleAuthRedirect = (req, res) => {
  const { clientId, clientSecret, callbackUrl } = getGoogleConfig();
  const clientUrl = getClientUrl();

  if (!clientId || !clientSecret) {
    const msg =
      "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.";
    return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent(msg)}`);
  }

  pruneExpired(oauthStates);
  const state = crypto.randomBytes(24).toString("hex");
  oauthStates.set(state, { expiresAt: Date.now() + STATE_TTL_MS });

  const oauth2Client = new OAuth2Client(clientId, clientSecret, callbackUrl);
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "online",
    scope: ["openid", "email", "profile"],
    state,
    prompt: "select_account",
  });

  res.redirect(authUrl);
};

export const googleAuthCallback = async (req, res) => {
  const clientUrl = getClientUrl();
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(
      `${clientUrl}/login?oauthError=${encodeURIComponent("Google sign-in was cancelled.")}`
    );
  }

  pruneExpired(oauthStates);
  if (!state || !oauthStates.has(state)) {
    return res.redirect(
      `${clientUrl}/login?oauthError=${encodeURIComponent("Invalid or expired OAuth state.")}`
    );
  }
  oauthStates.delete(state);

  if (!code) {
    return res.redirect(
      `${clientUrl}/login?oauthError=${encodeURIComponent("Missing authorization code from Google.")}`
    );
  }

  try {
    const { clientId, clientSecret, callbackUrl } = getGoogleConfig();
    const oauth2Client = new OAuth2Client(clientId, clientSecret, callbackUrl);

    const { tokens } = await oauth2Client.getToken(String(code));
    if (!tokens.id_token) {
      throw new Error("Google did not return an ID token");
    }

    const ticket = await oauth2Client.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase();

    if (!email || !payload?.email_verified) {
      return res.redirect(
        `${clientUrl}/login?oauthError=${encodeURIComponent("Google account email is not verified.")}`
      );
    }

    const googleId = payload.sub;
    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        dirty = true;
      }
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
        dirty = true;
      }
      if (!user.username) {
        user.username = await generateUniqueUsername(payload.name, email);
        dirty = true;
      }
      if (dirty) await user.save();
    } else {
      const username = await generateUniqueUsername(payload.name, email);
      user = await User.create({
        name: payload.name || username,
        username,
        email,
        avatar: payload.picture || undefined,
        googleId,
        authProvider: "google",
        isVerified: true,
      });
    }

    pruneExpired(oauthExchangeCodes);
    const exchangeCode = crypto.randomBytes(24).toString("hex");
    oauthExchangeCodes.set(exchangeCode, {
      userPayload: buildAuthResponse(user),
      expiresAt: Date.now() + CODE_TTL_MS,
    });

    res.redirect(`${clientUrl}/oauth/callback?code=${exchangeCode}`);
  } catch (err) {
    console.error("Google OAuth callback error:", err.message);
    res.redirect(
      `${clientUrl}/login?oauthError=${encodeURIComponent("Google sign-in failed. Please try again.")}`
    );
  }
};

export const exchangeOAuthCode = (req, res) => {
  pruneExpired(oauthExchangeCodes);
  const { code } = req.body;
  if (!code || !oauthExchangeCodes.has(code)) {
    return res
      .status(400)
      .json({ message: "Invalid or expired OAuth exchange code" });
  }

  const entry = oauthExchangeCodes.get(code);
  oauthExchangeCodes.delete(code);
  res.status(200).json(entry.userPayload);
};
