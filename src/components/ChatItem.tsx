// src/components/ChatItem.tsx
import React from "react";
import clsx from "clsx";
import { type Chatroom } from "../store/useAuthStore";
import { shortTitle, timeAgo } from "../utils/format";

type ChatItemProps = {
  chatroom: Chatroom;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string, title: string) => void;
};

// Helper to generate the last message preview text for better readability
function getLastMessagePreview(chatroom: Chatroom): string {
  const lastMessage = chatroom.messages[chatroom.messages.length - 1];
  if (!lastMessage) return "No messages yet";
  if (lastMessage.text) return shortTitle(lastMessage.text, 30);
  if (lastMessage.image) return "📷 Image";
  return "No content";
}

export default function ChatItem({ chatroom, isSelected, onSelect, onDelete }: ChatItemProps) {
  const lastMessage = chatroom.messages[chatroom.messages.length - 1];

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection when clicking delete
    onDelete(chatroom.id, chatroom.title);
  };

  return (
    <button onClick={() => onSelect(chatroom.id)} className={clsx("w-full p-2 rounded text-left flex justify-between items-start gap-2 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400", { "ring-2 ring-indigo-300 dark:ring-indigo-600 bg-gray-100 dark:bg-gray-700": isSelected })}>
      <div>
        <div className="font-medium">{shortTitle(chatroom.title, 18)}</div>
        <div className="text-xs text-gray-500 dark:text-gray-300">{getLastMessagePreview(chatroom)}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-xs text-gray-400 mb-1">{lastMessage ? timeAgo(lastMessage.timestamp) : ""}</div>
        <button onClick={handleDelete} aria-label={`Delete chat "${chatroom.title}"`} className="text-xs px-2 py-1 border rounded text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-500 dark:hover:bg-red-900/50">
          Delete
        </button>
      </div>
    </button>
  );
}