const formatTime = (isoDate) => {
  if (!isoDate) return "";
  try {
    return new Date(isoDate).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export default function MessageBubble({ message, isOwn }) {
  return (
    <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap shadow-2xs sm:max-w-[68%] ${
          isOwn
            ? "rounded-br-sm bg-zinc-800 text-white dark:bg-zinc-700 dark:text-zinc-100"
            : "rounded-bl-sm border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-800 dark:text-zinc-100"
        }`}
      >
        {message.text}
      </div>

      <span className="mt-1 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">
        {formatTime(message.createdAt)}
      </span>
    </div>
  );
}
