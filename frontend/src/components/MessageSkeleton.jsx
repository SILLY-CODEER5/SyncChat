import { Loader2 } from "lucide-react";

export default function MessageSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-3 p-6"
      role="status"
      aria-label="Loading conversation"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-700 dark:text-zinc-200" />
      </div>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        Loading messages...
      </p>
    </div>
  );
}
