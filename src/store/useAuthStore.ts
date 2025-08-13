// src/store/useAuthStore.ts
import { create } from "zustand";

export type ChatMessage = {
  id: string;
  sender: "user" | "ai";
  text?: string;
  image?: string;
  timestamp: number;
};

export type Chatroom = {
  id: string;
  title: string;
  createdAt: number;
  messages: ChatMessage[];
};

type State = {
  isAuthenticated: boolean;
  phoneNumber: string;
  chatrooms: Chatroom[];
  currentChatId: string | null;

  login: (phone: string) => void;
  logout: () => void;
  createChatroom: (title: string) => string;
  deleteChatroom: (id: string) => void;
  selectChat: (id: string | null) => void;
  addMessage: (chatId: string, msg: ChatMessage) => void;
  prependOlderMessages: (chatId: string, older: ChatMessage[]) => void;
};

const STORAGE = "gemini_v1";

const loaded = (() => {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
})();

export const useAuthStore = create<State>((set, get) => {
  const initialChats: Chatroom[] = loaded?.chatrooms ?? [
    {
      id: "welcome",
      title: "General",
      createdAt: Date.now(),
      messages: [
        { id: "m1", sender: "ai", text: "Welcome to Gemini clone!", timestamp: Date.now() - 60000 }
      ]
    }
  ];

  const persist = () => {
    const s = get();
    localStorage.setItem(STORAGE, JSON.stringify({
      isAuthenticated: s.isAuthenticated,
      phoneNumber: s.phoneNumber,
      chatrooms: s.chatrooms,
      currentChatId: s.currentChatId
    }));
  };

  return {
    isAuthenticated: loaded?.isAuthenticated ?? false,
    phoneNumber: loaded?.phoneNumber ?? "",
    chatrooms: initialChats,
    currentChatId: loaded?.currentChatId ?? initialChats[0].id,

    login: (phone) => {
      set((s) => ({ ...s, isAuthenticated: true, phoneNumber: phone }));
      persist();
    },
    logout: () => {
      localStorage.removeItem(STORAGE);
      set({ isAuthenticated: false, phoneNumber: "", chatrooms: [], currentChatId: null });
    },
    createChatroom: (title) => {
      const id = Date.now().toString();
      set((s) => ({ ...s, chatrooms: [{ id, title, createdAt: Date.now(), messages: [] }, ...s.chatrooms], currentChatId: id }));
      persist();
      return id;
    },
    deleteChatroom: (id) => {
      set((s) => {
        const chats = s.chatrooms.filter(c => c.id !== id);
        const current = s.currentChatId === id ? (chats[0]?.id ?? null) : s.currentChatId;
        const next = { ...s, chatrooms: chats, currentChatId: current };
        localStorage.setItem(STORAGE, JSON.stringify({
          isAuthenticated: next.isAuthenticated,
          phoneNumber: next.phoneNumber,
          chatrooms: next.chatrooms,
          currentChatId: next.currentChatId
        }));
        return next;
      });
    },
    selectChat: (id) => {
      set(() => ({ currentChatId: id }));
      persist();
    },
    addMessage: (chatId, msg) => {
      set((s) => ({ ...s, chatrooms: s.chatrooms.map(c => c.id === chatId ? { ...c, messages: [...c.messages, msg] } : c) }));
      persist();
    },
    prependOlderMessages: (chatId, older) => {
      set((s) => ({ ...s, chatrooms: s.chatrooms.map(c => c.id === chatId ? { ...c, messages: [...older, ...c.messages] } : c) }));
      persist();
    }
  };
});
