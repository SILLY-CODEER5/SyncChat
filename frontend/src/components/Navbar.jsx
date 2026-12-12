import { useCallback, useState } from "react";
import { LogOut, MessageSquare } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import Avatar from "./Avatar";
import ThemeToggle from "./ThemeToggle";
import UserProfile from "./UserProfile";

export default function Navbar() {
  const { authUser, logout } = useAuthStore();
  const disconnectSocket = useChatStore((state) => state.disconnectSocket);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleCloseProfile = useCallback(() => {
    setIsProfileOpen(false);
  }, []);

  const handleLogout = () => {
    disconnectSocket();
    logout();
  };

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-800/90">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-white shadow-xs dark:bg-zinc-700 dark:text-zinc-100">
            <MessageSquare className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            SyncChat
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />

          {authUser && (
            <>
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                aria-label="Open user profile"
                title="View & edit profile"
                className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 p-1 transition-colors hover:border-zinc-300 hover:bg-zinc-100 sm:pr-3 dark:border-zinc-700 dark:bg-zinc-900/60 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
              >
                <Avatar src={authUser.avatar} name={authUser.name} size="sm" />
                <span className="hidden max-w-32 truncate text-xs font-medium text-zinc-700 sm:inline dark:text-zinc-200">
                  {authUser.name}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          )}
        </div>
      </header>

      <UserProfile
        key={isProfileOpen ? "open" : "closed"}
        isOpen={isProfileOpen}
        onClose={handleCloseProfile}
      />
    </>
  );
}
