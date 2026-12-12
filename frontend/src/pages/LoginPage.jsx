import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import GoogleOAuthButton from "../components/GoogleOAuthButton";
import OtpVerificationForm from "../components/OtpVerificationForm";
import { useAuthStore } from "../store/useAuthStore";

export default function LoginPage() {
  const {
    login,
    sendLoginOtp,
    verifyLoginOtp,
    isLoggingIn,
    isSendingOtp,
    isVerifyingOtp,
    authError,
    clearError,
  } = useAuthStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [oauthError, setOauthError] = useState(() =>
    searchParams.get("oauthError")
  );
  const [mode, setMode] = useState("password"); // "password" | "otp"
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // null | { email, devOtp }

  useEffect(() => {
    clearError();
    if (searchParams.has("oauthError")) {
      const next = new URLSearchParams(searchParams);
      next.delete("oauthError");
      setSearchParams(next, { replace: true });
    }
  }, [clearError, searchParams, setSearchParams]);

  const clearErrors = () => {
    if (authError) clearError();
    if (oauthError) setOauthError(null);
  };

  const switchMode = (nextMode) => {
    clearErrors();
    setMode(nextMode);
    setOtpStep(null);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    clearErrors();
    await login({
      email: formData.email.trim(),
      password: formData.password,
    });
  };

  const handleSendOtpSubmit = async (e) => {
    e.preventDefault();
    clearErrors();
    const res = await sendLoginOtp(formData.email.trim());
    if (res.ok) {
      setOtpStep({ email: res.email, devOtp: res.devOtp });
    }
  };

  const handleVerifyOtp = async (otp) => {
    if (!otpStep) return;
    await verifyLoginOtp({ email: otpStep.email, otp });
  };

  const handleResendLoginOtp = async () => {
    if (!otpStep) return false;
    const res = await sendLoginOtp(otpStep.email);
    if (res.ok) {
      setOtpStep({ email: res.email, devOtp: res.devOtp });
      return true;
    }
    return false;
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your conversations"
      error={oauthError || authError}
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-zinc-800 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950 hover:decoration-zinc-500 dark:text-zinc-200 dark:decoration-zinc-600 dark:hover:text-white dark:hover:decoration-zinc-400"
          >
            Create one
          </Link>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-700 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => switchMode("password")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
            mode === "password"
              ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => switchMode("otp")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
            mode === "otp"
              ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          Login with OTP
        </button>
      </div>

      {mode === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => {
                  clearErrors();
                  setFormData((prev) => ({ ...prev, email: e.target.value }));
                }}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => {
                  clearErrors();
                  setFormData((prev) => ({ ...prev, password: e.target.value }));
                }}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-10 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
          >
            {isLoggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoggingIn ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : otpStep ? (
        <OtpVerificationForm
          email={otpStep.email}
          devOtp={otpStep.devOtp}
          isVerifying={isVerifyingOtp}
          isResending={isSendingOtp}
          submitLabel="Verify & Sign in"
          onSubmit={handleVerifyOtp}
          onResend={handleResendLoginOtp}
          onBack={() => {
            clearErrors();
            setOtpStep(null);
          }}
        />
      ) : (
        <form onSubmit={handleSendOtpSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="otp-login-email"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Account email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                id="otp-login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => {
                  clearErrors();
                  setFormData((prev) => ({ ...prev, email: e.target.value }));
                }}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSendingOtp}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
          >
            {isSendingOtp && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSendingOtp ? "Sending code..." : "Send login code"}
          </button>
        </form>
      )}

      {!otpStep && (
        <>
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
            <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
              or
            </span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
          </div>
          <GoogleOAuthButton label="Continue with Google" />
        </>
      )}
    </AuthLayout>
  );
}
