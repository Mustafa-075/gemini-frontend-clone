// src/components/ChatList.tsx
import React from "react";
import { useAuthStore } from "../store/useAuthStore";
import { toast } from "react-toastify";
import ChatItem from "./ChatItem";

type Props = {
  filter: string;
};

export default function ChatList({ filter }: Props) {
  const chatrooms = useAuthStore((s) => s.chatrooms);
  const selectChat = useAuthStore((s) => s.selectChat);
  const current = useAuthStore((s) => s.currentChatId);
  const deleteChat = useAuthStore((s) => s.deleteChatroom);

  const items = React.useMemo(() => {
    // 1. Sort by most recent message for better UX
    const sorted = [...chatrooms].sort((a, b) => {
      const lastA = a.messages[a.messages.length - 1]?.timestamp ?? 0;
      const lastB = b.messages[b.messages.length - 1]?.timestamp ?? 0;
      return lastB - lastA;
    });

    // 2. Filter by search query
    const q = filter.trim().toLowerCase();
    return q ? sorted.filter((c) => c.title.toLowerCase().includes(q)) : sorted;
  }, [chatrooms, filter]);

  // Extracted delete handler for better readability and to manage side-effects
  const handleDeleteChat = (id: string, title: string) => {
    // The native `confirm` dialog is blocking and has a poor UX.
    // In a real app, this should be replaced with a custom, non-blocking modal.
    const confirmed = confirm(`Are you sure you want to delete the chat "${title}"?`);
    if (!confirmed) return;

    deleteChat(id);
    toast.success("Chatroom deleted");
  };

  return (
    <aside className="w-full sm:w-72 border rounded p-2 bg-white dark:bg-gray-800">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium">Chats</h3>
        <div className="text-xs text-gray-500">{items.length} found</div>
      </div>

      <div className="space-y-2 max-h-[60vh] overflow-auto">
        {items.length > 0 ? (
          items.map((c) => <ChatItem key={c.id} chatroom={c} isSelected={current === c.id} onSelect={selectChat} onDelete={handleDeleteChat} />)
        ) : (
          <div className="text-center text-sm text-gray-500 py-4">No chats found.</div>
        )}
      </div>
    </aside>
  );
}
