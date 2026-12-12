import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import ContactItem from "./ContactItem";
import FriendSearch from "./FriendSearch";
import SidebarSkeleton from "./SidebarSkeleton";

export default function Sidebar() {
  const {
    users,
    onlineUsers,
    selectedUser,
    isUsersLoading,
    fetchUsers,
    setSelectedUser,
  } = useChatStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [isFriendSearchOpen, setIsFriendSearchOpen] = useState(false);

  const handleCloseSearch = useCallback(() => {
    setIsFriendSearchOpen(false);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const onlineContactsCount = useMemo(
    () => users.filter((u) => onlineUsers.includes(u._id)).length,
    [users, onlineUsers]
  );

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().replace(/^@+/, "").toLowerCase();
    return users.filter((user) => {
      const matchesOnline = !showOnlineOnly || onlineUsers.includes(user._id);
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.username?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query);
      return matchesOnline && matchesQuery;
    });
  }, [users, onlineUsers, showOnlineOnly, searchQuery]);

  return (
    <>
      <aside
        className={`flex h-full w-full flex-col border-r border-zinc-200 bg-white md:w-80 md:shrink-0 dark:border-zinc-800 dark:bg-zinc-900/60 ${
          selectedUser ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Friends
              </h2>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {onlineContactsCount} online
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsFriendSearchOpen(true)}
              aria-label="Add friend"
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-900 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter friends..."
              aria-label="Filter friends"
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800"
            />
          </div>

          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 select-none dark:text-zinc-400">
            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(e) => setShowOnlineOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-800 dark:border-zinc-600 dark:accent-zinc-400"
            />
            <span>Show online only</span>
          </label>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isUsersLoading ? (
            <SidebarSkeleton />
          ) : filteredUsers.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center px-4 text-center">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                {users.length === 0 ? "No friends added yet" : "No matching friends"}
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                {users.length === 0
                  ? "Search for users to add them to your chat list."
                  : "Try adjusting your filter or online toggle."}
              </p>
              {users.length === 0 && (
                <button
                  type="button"
                  onClick={() => setIsFriendSearchOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-900 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Find Friends</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {filteredUsers.map((user) => (
                <ContactItem
                  key={user._id}
                  user={user}
                  isOnline={onlineUsers.includes(user._id)}
                  isSelected={selectedUser?._id === user._id}
                  onSelect={setSelectedUser}
                />
              ))}
            </div>
          )}
        </div>
      </aside>

      <FriendSearch
        key={isFriendSearchOpen ? "open" : "closed"}
        isOpen={isFriendSearchOpen}
        onClose={handleCloseSearch}
      />
    </>
  );
}
