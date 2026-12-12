import { ArrowLeft } from "lucide-react";
import Avatar from "./Avatar";

export default function ChatHeader({ user, isOnline, typingName, onBack }) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-800/90">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to contacts"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <Avatar src={user.avatar} name={user.name} size="md" isOnline={isOnline} />

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {user.name}
          </h3>
          <p
            className={`text-xs ${
              typingName
                ? "font-medium text-zinc-600 dark:text-zinc-300"
                : isOnline
                  ? "font-medium text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-400 dark:text-zinc-500"
            }`}
          >
            {typingName ? "typing..." : isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>
    </div>
  );
}
