export default function SidebarSkeleton({ count = 6 }) {
  return (
    <div className="space-y-1 p-2" aria-label="Loading contacts">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3 rounded-xl px-3 py-2.5">
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700/70" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700/70" />
            <div className="h-2.5 w-16 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
