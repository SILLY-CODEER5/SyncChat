import nodemailer from "nodemailer";

export const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Sends a verification or login OTP email via Nodemailer SMTP, or logs to console in dev mode if SMTP is unset.
 */
export const sendOtpEmail = async ({ to, otp, purpose }) => {
  const subject =
    purpose === "signup"
      ? "SyncChat — Verify your email"
      : "SyncChat — Your sign-in code";

  const actionText =
    purpose === "signup"
      ? "verify your email and finish creating your account"
      : "sign in to your SyncChat account";

  if (!isSmtpConfigured()) {
    console.log(
      `\n[DEV OTP FALLBACK] Purpose: ${purpose.toUpperCase()} | To: ${to} | Code: ${otp} (valid 10 min)\n`
    );
    return { mode: "console", devOtp: otp };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"SyncChat" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text: `Your SyncChat verification code is: ${otp}\n\nUse this code to ${actionText}. It expires in 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 460px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px;">
        <h2 style="margin: 0 0 8px; color: #18181b;">SyncChat</h2>
        <p style="margin: 0 0 16px; color: #52525b; font-size: 14px;">
          Use the 6-digit code below to ${actionText}. This code expires in 10 minutes.
        </p>
        <div style="padding: 14px 20px; background: #f4f4f5; border-radius: 10px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #18181b;">
          ${otp}
        </div>
        <p style="margin: 16px 0 0; color: #71717a; font-size: 12px;">
          If you didn't request this code, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  return { mode: "smtp" };
};
