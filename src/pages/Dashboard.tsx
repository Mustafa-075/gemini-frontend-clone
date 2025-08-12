// src/pages/Dashboard.tsx
import React from "react";
import Header from "../components/Header";
import ChatList from "../components/ChatList";
import { useAuthStore } from "../store/useAuthStore";
import { toast } from "react-toastify";
import ChatroomView from "./Chatroom";

export default function Dashboard() {
  const [query, setQuery] = React.useState("");
  const createChat = useAuthStore((s) => s.createChatroom);
  const currentChatId = useAuthStore((s) => s.currentChatId);
  const selectChat = useAuthStore((s) => s.selectChat);

  return (
    <div className="min-h-screen p-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="sm:col-span-1">
          <Header query={query} setQuery={setQuery} />
          <div className="mb-3">
            <div className="flex gap-2">
              <input id="newTitle" placeholder="New chat title" className="flex-1 p-2 border rounded bg-white dark:bg-gray-800" />
              <button
                onClick={() => {
                  const el = document.getElementById("newTitle") as HTMLInputElement;
                  const val = el?.value?.trim();
                  if (!val) {
                    toast.error("Please enter a title");
                    return;
                  }
                  const id = createChat(val);
                  toast.success("Chatroom created");
                  // select created chat
                  setTimeout(() => selectChat(id), 0);
                  el.value = "";
                }}
                className="px-3 py-2 rounded bg-indigo-600 text-white"
              >
                Create
              </button>
            </div>
          </div>

          <ChatList filter={query} />
        </div>

        <div className="sm:col-span-3">
          {currentChatId ? (
            <ChatroomView key={currentChatId} />
          ) : (
            <div className="h-[60vh] flex items-center justify-center border rounded bg-white dark:bg-gray-800">
              <div className="text-center">
                <div className="text-lg font-semibold">No chat selected</div>
                <div className="text-sm text-gray-500">Create or choose a chatroom to start messaging.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
