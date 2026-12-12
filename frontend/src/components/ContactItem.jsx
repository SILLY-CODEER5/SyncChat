import Avatar from "./Avatar";

export default function ContactItem({ user, isOnline, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(user)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
        isSelected
          ? "bg-zinc-200/80 text-zinc-900 dark:bg-zinc-700/70 dark:text-zinc-100"
          : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/80"
      }`}
    >
      <Avatar src={user.avatar} name={user.name} size="md" isOnline={isOnline} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {user.name}
          </p>
          {user.username && (
            <span className="truncate text-xs text-zinc-400 dark:text-zinc-500">
              @{user.username}
            </span>
          )}
        </div>
        <p
          className={`text-xs ${
            isOnline
              ? "font-medium text-emerald-600 dark:text-emerald-400"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </button>
  );
}
