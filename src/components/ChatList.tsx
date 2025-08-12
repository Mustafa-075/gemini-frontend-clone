// src/components/ChatList.tsx
import React from "react";
import { useAuthStore, type Chatroom } from "../store/useAuthStore";
import { shortTitle, timeAgo } from "../utils/format";
import { toast } from "react-toastify";

type Props = {
  filter: string;
};

export default function ChatList({ filter }: Props) {
  const chatrooms = useAuthStore((s) => s.chatrooms);
  const selectChat = useAuthStore((s) => s.selectChat);
  const current = useAuthStore((s) => s.currentChatId);
  const deleteChat = useAuthStore((s) => s.deleteChatroom);

  const items = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? chatrooms.filter((c) => c.title.toLowerCase().includes(q)) : chatrooms;
  }, [chatrooms, filter]);

  return (
    <aside className="w-full sm:w-72 border rounded p-2 bg-white dark:bg-gray-800">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium">Chats</h3>
        <div className="text-xs text-gray-500">{items.length}</div>
      </div>

      <div className="space-y-2 max-h-[60vh] overflow-auto">
        {items.map((c) => {
          const last = c.messages[c.messages.length - 1];
          return (
            <div
              key={c.id}
              className={`p-2 rounded cursor-pointer flex justify-between items-start gap-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                current === c.id ? "ring-2 ring-indigo-300 dark:ring-indigo-600" : ""
              }`}
              onClick={() => selectChat(c.id)}
              role="button"
              tabIndex={0}
            >
              <div>
                <div className="font-medium">{shortTitle(c.title, 18)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-300">
                  {last ? (last.text ? shortTitle(last.text, 30) : last.image ? "📷 Image" : "") : "No messages"}
                </div>
              </div>
              <div className="text-xs text-gray-400">
                {last ? timeAgo(last.timestamp) : ""}
                <div className="mt-1 flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const confirmed = confirm(`Delete chat "${c.title}"?`);
                      if (!confirmed) return;
                      deleteChat(c.id);
                      toast.success("Chatroom deleted");
                    }}
                    className="text-xs px-2 py-1 border rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
