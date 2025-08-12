// src/pages/Chatroom.tsx
import React from "react";
import { useAuthStore, type ChatMessage } from "../store/useAuthStore";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { toast } from "react-toastify";

export default function ChatroomView() {
  const currentId = useAuthStore((s) => s.currentChatId);
  const chat = useAuthStore((s) => s.chatrooms.find((c) => c.id === currentId) ?? null);
  const addMessage = useAuthStore((s) => s.addMessage);
  const appendOlder = useAuthStore((s) => s.appendOlderMessages);
  const selectChat = useAuthStore((s) => s.selectChat);

  const [isTyping, setIsTyping] = React.useState(false);
  const aiQueueRef = React.useRef<number | null>(null);

  if (!chat) {
    return null;
  }

  // simulate AI reply queue: when user sends message, schedule AI response
  const onSend = (text?: string, image?: string) => {
    // add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString() + "u",
      sender: "user",
      text,
      image,
      timestamp: Date.now(),
    };
    addMessage(chat.id, userMsg);

    // schedule AI typing + response with throttling
    if (aiQueueRef.current) {
      window.clearTimeout(aiQueueRef.current);
      aiQueueRef.current = null;
    }
    // show typing after short delay
    setIsTyping(true);
    aiQueueRef.current = window.setTimeout(() => {
      // AI composes reply (throttle longer for longer input)
      const replyDelay = Math.min(2000 + (text ? Math.min(text.length * 20, 3000) : 1000), 6000);
      setTimeout(() => {
        // simple fake response
        const aiMsg: ChatMessage = {
          id: Date.now().toString() + "a",
          sender: "ai",
          text: text ? `Echo: ${text}` : image ? "Nice image! Here's a comment." : "Here's a reply from Gemini.",
          timestamp: Date.now(),
        };
        addMessage(chat.id, aiMsg);
        setIsTyping(false);
        toast.info("Gemini replied");
      }, replyDelay);
    }, 700);
  };

  // simulate loading older messages (reverse infinite scroll)
  const loadOlder = () => {
    // create 10 dummy older messages and prepend
    const older = Array.from({ length: 10 }).map((_, i) => ({
      id: `older-${Date.now()}-${i}`,
      sender: i % 2 === 0 ? "ai" : "user",
      text: `Older message ${i + 1}`,
      timestamp: Date.now() - (i + 1) * 1000 * 60 * 60,
    }));
    appendOlder(chat.id, older);
    toast.info("Loaded older messages (simulated)");
  };

  return (
    <div className="h-[75vh] flex flex-col border rounded bg-white dark:bg-gray-800">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div>
          <div className="font-semibold">{chat.title}</div>
          <div className="text-xs text-gray-500 dark:text-gray-300">{chat.messages.length} messages</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              selectChat(null);
            }}
            className="px-2 py-1 border rounded"
          >
            Back
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-3">
        <MessageList
          chatId={chat.id}
          messages={chat.messages}
          onLoadOlder={loadOlder}
          isTyping={isTyping}
        />
      </div>

      <div className="px-3 py-2 border-t">
        <MessageInput onSend={onSend} />
      </div>
    </div>
  );
}
