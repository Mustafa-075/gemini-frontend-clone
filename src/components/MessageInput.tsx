// src/components/MessageInput.tsx
import React, { useRef, useState } from "react";

type Props = {
  onSend: (text?: string, image?: string) => void;
};

export default function MessageInput({ onSend }: Props) {
  const [text, setText] = useState("");
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const send = () => {
    if (!text.trim() && !uploadPreview) return;
    onSend(text.trim() || undefined, uploadPreview ?? undefined);
    setText("");
    setUploadPreview(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="space-y-2">
      {uploadPreview && (
        <div className="flex items-start gap-2">
          <img src={uploadPreview} alt="preview" className="w-24 h-24 object-cover rounded" />
          <div className="flex-1">
            <div className="text-sm">Image ready to send</div>
            <div className="flex gap-2 mt-2">
              <button onClick={() => send()} className="px-3 py-1 rounded bg-indigo-600 text-white">Send</button>
              <button onClick={() => setUploadPreview(null)} className="px-3 py-1 border rounded">Remove</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type a message (Enter to send, Shift+Enter for newline)"
          className="flex-1 p-2 border rounded bg-white dark:bg-gray-800 resize-none"
          rows={2}
        />

        <div className="flex flex-col gap-2">
          <label className="px-2 py-1 border rounded cursor-pointer text-sm">
            📷
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>

          <button onClick={() => send()} className="px-3 py-1 bg-indigo-600 text-white rounded">Send</button>
        </div>
      </div>
    </div>
  );
}
