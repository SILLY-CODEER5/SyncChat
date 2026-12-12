import { generateToken } from "./generateToken.js";

/**
 * Formats the standard authenticated user + JWT payload returned by auth endpoints.
 */
export const buildAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  isVerified: user.isVerified,
  authProvider: user.authProvider,
  createdAt: user.createdAt,
  token: generateToken(user._id),
});
