import { useEffect, useRef } from "react";
import { MessageSquare } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { buildRoomId, useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./MessageSkeleton";
import TypingIndicator from "./TypingIndicator";

export default function ChatContainer() {
  const authUser = useAuthStore((state) => state.authUser);
  const {
    selectedUser,
    messages,
    isMessagesLoading,
    onlineUsers,
    typingByRoom,
    setSelectedUser,
  } = useChatStore();

  const messageEndRef = useRef(null);

  const activeRoomId =
    authUser && selectedUser ? buildRoomId(authUser._id, selectedUser._id) : null;
  const typingName = activeRoomId ? typingByRoom[activeRoomId] : null;
  const isOnline = selectedUser ? onlineUsers.includes(selectedUser._id) : false;

  useEffect(() => {
    if (!isMessagesLoading) {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, typingName, isMessagesLoading]);

  if (!selectedUser) return null;

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-zinc-50 dark:bg-zinc-900">
      <ChatHeader
        user={selectedUser}
        isOnline={isOnline}
        typingName={typingName}
        onBack={() => setSelectedUser(null)}
      />

      {isMessagesLoading ? (
        <MessageSkeleton />
      ) : (
        <div className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-2xs dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-400">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                No messages yet
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Send a message below to start chatting with {selectedUser.name}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  isOwn={message.senderId === authUser?._id}
                />
              ))}
            </div>
          )}
          <TypingIndicator name={typingName} />
          <div ref={messageEndRef} />
        </div>
      )}

      <MessageInput key={selectedUser._id} />
    </section>
  );
}
