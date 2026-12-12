import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

export default function MessageInput() {
  const { selectedUser, sendMessage, emitTyping, emitStopTyping } =
    useChatStore();
  const [text, setText] = useState("");
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    };
  }, [selectedUser?._id]);

  const handleChange = (e) => {
    const nextValue = e.target.value;
    setText(nextValue);

    if (nextValue.trim()) {
      emitTyping();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        emitStopTyping();
        typingTimeoutRef.current = null;
      }, 1500);
    } else {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      emitStopTyping();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    emitStopTyping();
    sendMessage(trimmed);
    setText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-zinc-200 bg-white p-3 sm:px-4 dark:border-zinc-800 dark:bg-zinc-800/90"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={handleChange}
          placeholder={`Message ${selectedUser?.name || ""}...`}
          aria-label="Type a message"
          className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-900"
        />

        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send message"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-white transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
