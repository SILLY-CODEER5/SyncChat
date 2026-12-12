import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export default function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const exchangeOAuthCode = useAuthStore((state) => state.exchangeOAuthCode);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const code = searchParams.get("code");
    if (!code) {
      navigate("/login?oauthError=Missing+OAuth+code", { replace: true });
      return;
    }

    exchangeOAuthCode(code).then((res) => {
      if (res.ok) {
        navigate("/", { replace: true });
      } else {
        navigate(
          `/login?oauthError=${encodeURIComponent(res.message || "Google sign-in failed.")}`,
          { replace: true }
        );
      }
    });
  }, [searchParams, exchangeOAuthCode, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-50 p-6 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-700 dark:text-zinc-200" />
      </div>
      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
        Completing Google sign-in...
      </p>
    </div>
  );
}
