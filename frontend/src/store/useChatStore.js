import { create } from "zustand";
import { io } from "socket.io-client";
import axiosInstance from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const buildRoomId = (userA, userB) => [userA, userB].sort().join("_");

export const useChatStore = create((set, get) => ({
  socket: null,
  onlineUsers: [],
  users: [],
  searchResults: [],
  selectedUser: null,
  messages: [],
  typingByRoom: {},
  isUsersLoading: false,
  isSearchingUsers: false,
  addingFriendId: null,
  isMessagesLoading: false,

  connectSocket: (token) => {
    if (!token || get().socket?.connected) return;

    const existing = get().socket;
    if (existing) existing.disconnect();

    const socket = io(BACKEND_URL, {
      auth: { token },
    });

    socket.on("get_online_users", (onlineIds) => {
      set({ onlineUsers: onlineIds });
    });

    socket.on("receive_message", (incoming) => {
      const { selectedUser, messages } = get();
      const currentUserId = useAuthStore.getState().authUser?._id;
      if (!selectedUser || !currentUserId) return;

      const activeRoomId = buildRoomId(currentUserId, selectedUser._id);
      if (incoming.roomId !== activeRoomId) return;

      const alreadyExists = messages.some((m) => m._id === incoming._id);
      if (!alreadyExists) {
        set({ messages: [...messages, incoming] });
      }
    });

    socket.on("user_typing", ({ roomId, senderName }) => {
      set((state) => ({
        typingByRoom: { ...state.typingByRoom, [roomId]: senderName || "Someone" },
      }));
    });

    socket.on("user_stop_typing", ({ roomId }) => {
      set((state) => {
        if (!state.typingByRoom[roomId]) return state;
        const next = { ...state.typingByRoom };
        delete next[roomId];
        return { typingByRoom: next };
      });
    });

    socket.on("friend_added", (newFriend) => {
      if (!newFriend?._id) return;
      set((state) => {
        const exists = state.users.some((u) => u._id === newFriend._id);
        return exists ? state : { users: [...state.users, newFriend] };
      });
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
    }
    set({
      socket: null,
      onlineUsers: [],
      users: [],
      searchResults: [],
      selectedUser: null,
      messages: [],
      typingByRoom: {},
      isSearchingUsers: false,
      addingFriendId: null,
    });
  },

  fetchUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/api/auth/users");
      set({ users: res.data });
    } catch (error) {
      console.error("Failed to fetch contacts:", error);
    } finally {
      set({ isUsersLoading: false });
    }
  },

  searchUsers: async (query = "", onlineOnly = false) => {
    set({ isSearchingUsers: true });
    try {
      const res = await axiosInstance.get("/api/auth/users/search", {
        params: { q: query, onlineOnly },
      });
      set({ searchResults: res.data });
    } catch (error) {
      console.error("Failed to search users:", error);
    } finally {
      set({ isSearchingUsers: false });
    }
  },

  clearSearchResults: () => set({ searchResults: [], isSearchingUsers: false }),

  addFriend: async (userId) => {
    set({ addingFriendId: userId });
    try {
      const res = await axiosInstance.post(`/api/auth/friends/${userId}`);
      const addedUser = res.data;
      set((state) => {
        const exists = state.users.some((u) => u._id === addedUser._id);
        return exists ? state : { users: [...state.users, addedUser] };
      });
      return addedUser;
    } catch (error) {
      console.error("Failed to add friend:", error);
      return null;
    } finally {
      set({ addingFriendId: null });
    }
  },

  setSelectedUser: async (user) => {
    const { socket, selectedUser: prevUser } = get();
    const currentUserId = useAuthStore.getState().authUser?._id;

    if (socket && currentUserId && prevUser && prevUser._id !== user?._id) {
      socket.emit("leave_room", buildRoomId(currentUserId, prevUser._id));
    }

    if (!user) {
      set({ selectedUser: null, messages: [], isMessagesLoading: false });
      return;
    }

    set({ selectedUser: user, messages: [], isMessagesLoading: true });

    try {
      const res = await axiosInstance.get(`/api/messages/${user._id}`);
      set({ messages: res.data });

      if (socket && currentUserId) {
        socket.emit("join_room", buildRoomId(currentUserId, user._id));
      }
    } catch (error) {
      console.error("Failed to fetch conversation history:", error);
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: (text) => {
    const { selectedUser, socket } = get();
    const trimmed = text?.trim();
    if (!selectedUser || !socket || !trimmed) return;

    socket.emit("send_message", {
      receiverId: selectedUser._id,
      text: trimmed,
    });
  },

  emitTyping: () => {
    const { selectedUser, socket } = get();
    const authUser = useAuthStore.getState().authUser;
    if (!selectedUser || !socket || !authUser) return;

    socket.emit("typing", {
      roomId: buildRoomId(authUser._id, selectedUser._id),
      senderName: authUser.name,
    });
  },

  emitStopTyping: () => {
    const { selectedUser, socket } = get();
    const authUser = useAuthStore.getState().authUser;
    if (!selectedUser || !socket || !authUser) return;

    socket.emit("stop_typing", {
      roomId: buildRoomId(authUser._id, selectedUser._id),
    });
  },
}));
