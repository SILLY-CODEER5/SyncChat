import { MessageSquare } from "lucide-react";

export default function NoChatSelected() {
  return (
    <div className="hidden flex-1 flex-col items-center justify-center bg-zinc-50 p-6 md:flex dark:bg-zinc-900">
      <div className="max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-800/80">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800 text-white shadow-xs dark:bg-zinc-700 dark:text-zinc-100">
          <MessageSquare className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Welcome to SyncChat
        </h2>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Select a contact from the sidebar to start messaging in real time.
        </p>
      </div>
    </div>
  );
}
