// src/components/MessageList.tsx
import React, { useEffect, useRef, useState } from "react";
import { type ChatMessage } from "../store/useAuthStore";
import { timeAgo } from "../utils/format";

type Props = {
  chatId: string;
  messages: ChatMessage[];
  onLoadOlder: () => void;
  isTyping?: boolean;
};

export default function MessageList({ chatId, messages, onLoadOlder, isTyping }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [page] = useState(20); // page size for client pagination - currently we manage with full array but show controls
  const [autoScroll, setAutoScroll] = useState(true);

  // Auto-scroll to bottom when new messages and autoScroll enabled
  useEffect(() => {
    if (!containerRef.current) return;
    if (!autoScroll) return;
    containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [messages, autoScroll]);

  // Reverse infinite scroll: when user scrolls to top, call onLoadOlder
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (el.scrollTop < 40) {
          onLoadOlder();
        }
        // if user scrolled up, disable auto scroll
        const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        setAutoScroll(nearBottom);
        ticking = false;
      });
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [onLoadOlder]);

  // Copy-to-clipboard on hover: handled per message button
  const handleCopy = async (text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      // can't toast from here (no toast import) — but parent toasts on events; optionally show small feedback
    } catch (err) {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className="h-full overflow-auto space-y-3 p-2">
      {messages.map((m) => (
        <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[70%] p-2 rounded ${m.sender === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"}`}>
            <div className="flex items-start gap-2">
              <div className="flex-1">
                {m.text && <div className="whitespace-pre-wrap">{m.text}</div>}
                {m.image && <img src={m.image} alt="uploaded" className="mt-2 max-h-64 object-contain rounded" />}
                <div className="text-xs text-gray-500 mt-1 flex items-center justify-between">
                  <span>{timeAgo(m.timestamp)}</span>
                  <span className="flex gap-2">
                    {m.text && (
                      <button
                        title="Copy message"
                        onClick={() => handleCopy(m.text)}
                        className="px-2 py-1 text-xs border rounded"
                        aria-label="Copy message"
                      >
                        Copy
                      </button>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {isTyping && (
        <div className="text-sm text-gray-500">Gemini is typing...</div>
      )}
    </div>
  );
}
