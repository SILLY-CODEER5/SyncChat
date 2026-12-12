import { useEffect } from "react";
import ChatContainer from "../components/ChatContainer";
import Navbar from "../components/Navbar";
import NoChatSelected from "../components/NoChatSelected";
import Sidebar from "../components/Sidebar";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

export default function ChatPage() {
  const token = useAuthStore((state) => state.token);
  const { selectedUser, connectSocket, disconnectSocket } = useChatStore();

  useEffect(() => {
    if (token) {
      connectSocket(token);
    }
    return () => {
      disconnectSocket();
    };
  }, [token, connectSocket, disconnectSocket]);

  return (
    <div className="flex h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
      <Navbar />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar />
        {selectedUser ? <ChatContainer /> : <NoChatSelected />}
      </div>
    </div>
  );
}
