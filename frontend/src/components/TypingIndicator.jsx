export default function TypingIndicator({ name }) {
  if (!name) return null;

  return (
    <div className="flex items-center gap-2 px-1 py-1">
      <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-zinc-200 bg-white px-3 py-2 shadow-2xs dark:border-zinc-700/80 dark:bg-zinc-800">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s] dark:bg-zinc-500" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s] dark:bg-zinc-500" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-500" />
      </div>
      <span className="text-xs text-zinc-400 dark:text-zinc-500">
        {name} is typing...
      </span>
    </div>
  );
}
