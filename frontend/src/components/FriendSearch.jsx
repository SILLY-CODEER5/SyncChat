import { useEffect, useRef, useState } from "react";
import { Check, Loader2, MessageSquare, Search, UserPlus, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import Avatar from "./Avatar";

export default function FriendSearch({ isOpen, onClose }) {
  const {
    users,
    onlineUsers,
    searchResults,
    isSearchingUsers,
    addingFriendId,
    searchUsers,
    clearSearchResults,
    addFriend,
    setSelectedUser,
  } = useChatStore();

  const [query, setQuery] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const inputRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearSearchResults();
    };
  }, [isOpen, clearSearchResults]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      searchUsers(query, onlineOnly);
    }, 250);
    return () => clearTimeout(timer);
  }, [isOpen, query, onlineOnly, searchUsers]);

  if (!isOpen) return null;

  const handleOpenChat = (person) => {
    setSelectedUser(person);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search and add friends"
    >
      <div
        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Find &amp; Add Friends
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close friend search"
            className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by @username, name, or email..."
              aria-label="Search users by username, name, or email"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pr-9 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 select-none dark:text-zinc-400">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-800 dark:border-zinc-600 dark:accent-zinc-400"
            />
            <span>Signed in (online) only</span>
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {isSearchingUsers ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-700 dark:text-zinc-200" />
              <span>Searching users...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center px-4 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                No users found
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                {query.trim()
                  ? `No ${onlineOnly ? "online " : ""}accounts match "${query.trim()}".`
                  : onlineOnly
                    ? "No other users are currently online."
                    : "No other registered users available yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {searchResults.map((person) => {
                const isFriend = users.some((u) => u._id === person._id);
                const isOnline = onlineUsers.includes(person._id);
                const isAdding = addingFriendId === person._id;

                return (
                  <div
                    key={person._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-colors hover:border-zinc-200 hover:bg-zinc-50 dark:hover:border-zinc-800 dark:hover:bg-zinc-800/70"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        src={person.avatar}
                        name={person.name}
                        size="md"
                        isOnline={isOnline}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {person.name}
                        </p>
                        <p className="truncate text-xs text-zinc-400 dark:text-zinc-500">
                          {person.username ? `@${person.username}` : person.email}
                        </p>
                      </div>
                    </div>

                    {isFriend ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Added
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenChat(person)}
                          aria-label={`Chat with ${person.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                        >
                          <MessageSquare className="h-3 w-3" />
                          Chat
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isAdding}
                        onClick={() => addFriend(person._id)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
                      >
                        {isAdding ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UserPlus className="h-3.5 w-3.5" />
                        )}
                        <span>{isAdding ? "Adding..." : "Add"}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
