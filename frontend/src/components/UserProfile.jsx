import { useEffect, useRef, useState } from "react";
import {
  AtSign,
  Calendar,
  Check,
  Image,
  Loader2,
  Mail,
  RefreshCw,
  User,
  X,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import Avatar from "./Avatar";

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

const formatJoinedDate = (isoDate) => {
  if (!isoDate) return null;
  try {
    return new Date(isoDate).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
};

export default function UserProfile({ isOpen, onClose }) {
  const {
    authUser,
    isUpdatingProfile,
    profileError,
    clearProfileError,
    updateProfile,
  } = useAuthStore();

  const [formData, setFormData] = useState({
    name: authUser?.name || "",
    username: authUser?.username || "",
    email: authUser?.email || "",
    avatar: authUser?.avatar || "",
  });
  const [localError, setLocalError] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearProfileError();
    };
  }, [isOpen, clearProfileError]);

  if (!isOpen || !authUser) return null;

  const handleChange = (field) => (e) => {
    if (localError) setLocalError(null);
    if (profileError) clearProfileError();
    if (savedSuccess) setSavedSuccess(false);

    const value =
      field === "username"
        ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
        : e.target.value;

    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRandomAvatar = () => {
    if (localError) setLocalError(null);
    if (profileError) clearProfileError();
    if (savedSuccess) setSavedSuccess(false);

    const seed = `${formData.username || formData.name || "user"}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    setFormData((prev) => ({
      ...prev,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(seed)}`,
    }));
  };

  const hasChanges =
    formData.name.trim() !== (authUser.name || "") ||
    formData.username.trim().toLowerCase() !== (authUser.username || "") ||
    formData.email.trim().toLowerCase() !== (authUser.email || "") ||
    formData.avatar.trim() !== (authUser.avatar || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedUsername = formData.username.trim().toLowerCase();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedAvatar = formData.avatar.trim();

    if (!trimmedName) {
      setLocalError("Name cannot be empty.");
      return;
    }
    if (!USERNAME_REGEX.test(trimmedUsername)) {
      setLocalError(
        "Username must be 3-24 characters (letters, numbers, underscores)."
      );
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError("Please enter a valid email address.");
      return;
    }
    if (trimmedAvatar && !/^https?:\/\//i.test(trimmedAvatar)) {
      setLocalError("Avatar URL must start with http:// or https://");
      return;
    }

    const ok = await updateProfile({
      name: trimmedName,
      username: trimmedUsername,
      email: trimmedEmail,
      avatar: trimmedAvatar,
    });

    if (ok) {
      setSavedSuccess(true);
    }
  };

  const joinedDate = formatJoinedDate(authUser.createdAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="User profile"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Your Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5">
          <div className="mb-5 flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/60">
            <Avatar
              src={formData.avatar}
              name={formData.name}
              size="lg"
              isOnline={true}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {formData.name || "Your Name"}
              </p>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {formData.username ? `@${formData.username}` : "Set a username"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRandomAvatar}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>New Avatar</span>
            </button>
          </div>

          {(localError || profileError) && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {localError || profileError}
            </div>
          )}

          {savedSuccess && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>Profile updated successfully.</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange("name")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-username"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Username
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="profile-username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={24}
                  placeholder="your_username"
                  value={formData.username}
                  onChange={handleChange("username")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange("email")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-avatar"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Avatar URL
              </label>
              <div className="relative">
                <Image className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  id="profile-avatar"
                  type="url"
                  placeholder="https://..."
                  value={formData.avatar}
                  onChange={handleChange("avatar")}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
                />
              </div>
            </div>

            {joinedDate && (
              <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Member since
                </span>
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {joinedDate}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={!hasChanges || isUpdatingProfile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
            >
              {isUpdatingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isUpdatingProfile ? "Saving..." : "Save changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
