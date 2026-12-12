import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound, Loader2, RefreshCw } from "lucide-react";

export default function OtpVerificationForm({
  email,
  devOtp,
  isVerifying,
  isResending,
  submitLabel = "Verify OTP",
  onSubmit,
  onResend,
  onBack,
}) {
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleOtpChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(digitsOnly);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    await onSubmit(otp);
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || isResending) return;
    const ok = await onResend();
    if (ok) setCooldown(30);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300">
        We sent a 6-digit verification code to{" "}
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {email}
        </span>
        .
      </div>

      {devOtp && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          Dev mode (SMTP not configured): use code{" "}
          <span className="font-mono font-bold tracking-wider">{devOtp}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="otp-code"
          className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          6-digit verification code
        </label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            placeholder="000000"
            value={otp}
            onChange={handleOtpChange}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 font-mono text-base tracking-[0.35em] text-zinc-900 placeholder:tracking-[0.35em] placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={otp.length !== 6 || isVerifying}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
      >
        {isVerifying && <Loader2 className="h-4 w-4 animate-spin" />}
        {isVerifying ? "Verifying..." : submitLabel}
      </button>

      <div className="flex items-center justify-between pt-1 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleResendClick}
          disabled={cooldown > 0 || isResending}
          className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-300 dark:hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isResending ? "animate-spin" : ""}`} />
          <span>
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
          </span>
        </button>
      </div>
    </form>
  );
}
