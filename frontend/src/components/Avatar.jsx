import { useState } from "react";

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-11 w-11 text-base",
};

const DOT_CLASSES = {
  sm: "h-2.5 w-2.5",
  md: "h-3 w-3",
  lg: "h-3 w-3",
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function Avatar({ src, name = "", size = "md", isOnline }) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const dotClass = DOT_CLASSES[size] || DOT_CLASSES.md;

  return (
    <div className={`relative inline-flex shrink-0 ${sizeClass}`}>
      {src && !imgFailed ? (
        <img
          src={src}
          alt={name || "User avatar"}
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-full border border-zinc-200 bg-zinc-100 object-cover dark:border-zinc-700 dark:bg-zinc-800"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full border border-zinc-300 bg-zinc-100 font-semibold text-zinc-800 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100">
          {getInitials(name)}
        </div>
      )}

      {typeof isOnline === "boolean" && (
        <span
          title={isOnline ? "Online" : "Offline"}
          className={`absolute right-0 bottom-0 block rounded-full ring-2 ring-white dark:ring-zinc-800 ${dotClass} ${
            isOnline
              ? "bg-emerald-500 dark:bg-emerald-400"
              : "bg-zinc-300 dark:bg-zinc-600"
          }`}
        />
      )}
    </div>
  );
}
