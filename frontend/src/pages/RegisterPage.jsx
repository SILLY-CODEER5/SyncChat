import { useEffect, useState } from "react";
import { AtSign, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import GoogleOAuthButton from "../components/GoogleOAuthButton";
import OtpVerificationForm from "../components/OtpVerificationForm";
import { useAuthStore } from "../store/useAuthStore";

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

export default function RegisterPage() {
  const {
    register,
    verifySignupOtp,
    resendSignupOtp,
    isRegistering,
    isSendingOtp,
    isVerifyingOtp,
    authError,
    clearError,
  } = useAuthStore();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [localError, setLocalError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // null | { email, devOtp }

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (field) => (e) => {
    if (localError) setLocalError(null);
    if (authError) clearError();
    const value =
      field === "username"
        ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
        : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedUsername = formData.username.trim().toLowerCase();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      setLocalError("Name is required.");
      return;
    }
    if (!USERNAME_REGEX.test(trimmedUsername)) {
      setLocalError(
        "Username must be 3-24 characters (letters, numbers, underscores)."
      );
      return;
    }
    if (formData.password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }

    const res = await register({
      name: trimmedName,
      username: trimmedUsername,
      email: trimmedEmail,
      password: formData.password,
    });
    if (res.ok) {
      setOtpStep({ email: res.email, devOtp: res.devOtp });
    }
  };

  const handleVerifyOtp = async (otp) => {
    if (!otpStep) return;
    await verifySignupOtp({ email: otpStep.email, otp });
  };

  const handleResendOtp = async () => {
    if (!otpStep) return false;
    const res = await resendSignupOtp(otpStep.email);
    if (res.ok) {
      setOtpStep((prev) => ({ ...prev, devOtp: res.devOtp }));
      return true;
    }
    return false;
  };

  return (
    <AuthLayout
      title={otpStep ? "Verify your email" : "Create your account"}
      subtitle={
        otpStep
          ? "Enter the 6-digit code to activate your account"
          : "Join SyncChat for real-time messaging"
      }
      error={localError || authError}
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-zinc-800 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950 hover:decoration-zinc-500 dark:text-zinc-200 dark:decoration-zinc-600 dark:hover:text-white dark:hover:decoration-zinc-400"
          >
            Sign in
          </Link>
        </>
      }
    >
      {otpStep ? (
        <OtpVerificationForm
          email={otpStep.email}
          devOtp={otpStep.devOtp}
          isVerifying={isVerifyingOtp}
          isResending={isSendingOtp}
          submitLabel="Verify & Complete Signup"
          onSubmit={handleVerifyOtp}
          onResend={handleResendOtp}
          onBack={() => {
            clearError();
            setOtpStep(null);
          }}
        />
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="register-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alice Johnson"
                  value={formData.name}
                  onChange={handleChange("name")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-username"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Username
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="register-username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={24}
                  autoComplete="username"
                  placeholder="alice_dev"
                  value={formData.username}
                  onChange={handleChange("username")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
                />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                3-24 characters: lowercase letters, numbers, or underscores
              </p>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alice@example.com"
                  value={formData.email}
                  onChange={handleChange("email")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange("password")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-10 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
            >
              {isRegistering && <Loader2 className="h-4 w-4 animate-spin" />}
              {isRegistering ? "Sending verification code..." : "Create account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
            <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
              or
            </span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
          </div>

          <GoogleOAuthButton label="Sign up with Google" />
        </>
      )}
    </AuthLayout>
  );
}
