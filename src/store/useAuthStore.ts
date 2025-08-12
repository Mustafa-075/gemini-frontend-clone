// src/store/useAuthStore.ts
import { create } from "zustand";

export type ChatMessage = {
  id: string;
  sender: "user" | "ai";
  text?: string;
  image?: string; // base64 or data URL
  timestamp: number;
};

export type Chatroom = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
};

type AuthState = {
  isAuthenticated: boolean;
  phoneNumber: string;
  chatrooms: Chatroom[];
  currentChatId: string | null;
  createChatroom: (title: string) => string;
  deleteChatroom: (id: string) => void;
  selectChat: (id: string | null) => void;
  addMessage: (chatroomId: string, message: ChatMessage) => void;
  appendOlderMessages: (chatroomId: string, older: ChatMessage[]) => void;
  logout: () => void;
};

const STORAGE_KEY = "gemini_app_v1";

const load = (): Partial<AuthState> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      isAuthenticated: !!parsed.isAuthenticated,
      phoneNumber: parsed.phoneNumber ?? "",
      chatrooms: parsed.chatrooms ?? [],
      currentChatId: parsed.currentChatId ?? null,
    };
  } catch {
    return {};
  }
};

export const useAuthStore = create<AuthState>((set, get) => {
  const init = load();

  const persist = () => {
    const s = get();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        isAuthenticated: s.isAuthenticated,
        phoneNumber: s.phoneNumber,
        chatrooms: s.chatrooms,
        currentChatId: s.currentChatId,
      })
    );
  };

  const makeMessage = (sender: "user" | "ai", text?: string, image?: string) => ({
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    sender,
    text,
    image,
    timestamp: Date.now(),
  });

  // create some initial demo data if none
  const initialRooms: Chatroom[] = init.chatrooms && init.chatrooms.length
    ? init.chatrooms
    : [
        {
          id: "demo-1",
          title: "General",
          createdAt: Date.now() - 1000 * 60 * 60 * 24,
          messages: [
            makeMessage("ai", "Hello! I'm Gemini. How can I help you today?"),
          ],
        },
      ];

  return {
    isAuthenticated: init.isAuthenticated ?? false,
    phoneNumber: init.phoneNumber ?? "",
    chatrooms: initialRooms,
    currentChatId: init.currentChatId ?? (initialRooms[0]?.id ?? null),

    createChatroom: (title: string) =>
      set(
        (state) => {
          const newRoom: Chatroom = {
            id: Date.now().toString(),
            title,
            createdAt: Date.now(),
            messages: [],
          };
          return { ...state, chatrooms: [newRoom, ...state.chatrooms] };
        },
        false,
        "createChatroom"
      ) && persist() && (get().chatrooms[0].id),

    deleteChatroom: (id: string) =>
      set(
        (state) => {
          const next = state.chatrooms.filter((c) => c.id !== id);
          const current = state.currentChatId === id ? (next[0]?.id ?? null) : state.currentChatId;
          return { ...state, chatrooms: next, currentChatId: current };
        },
        false,
        "deleteChatroom"
      ) && persist(),

    selectChat: (id: string | null) =>
      set(() => ({ currentChatId: id }), false, "selectChat") && persist(),

    addMessage: (chatroomId: string, message: ChatMessage) =>
      set(
        (state) => ({
          ...state,
          chatrooms: state.chatrooms.map((c) =>
            c.id === chatroomId ? { ...c, messages: [...c.messages, message] } : c
          ),
        }),
        false,
        "addMessage"
      ) && persist(),

    appendOlderMessages: (chatroomId: string, older: ChatMessage[]) =>
      set(
        (state) => ({
          ...state,
          chatrooms: state.chatrooms.map((c) =>
            c.id === chatroomId ? { ...c, messages: [...older, ...c.messages] } : c
          ),
        }),
        false,
        "appendOlderMessages"
      ) && persist(),

    logout: () =>
      set(
        () => ({
          isAuthenticated: false,
          phoneNumber: "",
          chatrooms: [],
          currentChatId: null,
        }),
        false,
        "logout"
      ) && localStorage.removeItem(STORAGE_KEY),
  } as AuthState;
});
