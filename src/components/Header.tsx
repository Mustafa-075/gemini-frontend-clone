// src/components/Header.tsx
import React from "react";
import useDebouncedValue from "../hooks/useDebouncedValue";
import { useAuthStore } from "../store/useAuthStore";
import { toast } from "react-toastify";
import clsx from "clsx";

type Props = {
  query: string;
  setQuery: (q: string) => void;
};

export default function Header({ query, setQuery }: Props) {
  const debounced = useDebouncedValue(query, 400);
  React.useEffect(() => {
    // we don't need to do side effects here; parent reads debounced value directly
  }, [debounced]);

  const logout = useAuthStore((s) => s.logout);
  const phone = useAuthStore((s) => s.phoneNumber);

  // Dark mode toggle
  const [dark, setDark] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved) return saved === "dark";
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  React.useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <header className="flex items-center justify-between gap-4 mb-4">
      <div>
        <h2 className="text-lg font-semibold">Gemini Clone</h2>
        <div className="text-xs text-gray-500 dark:text-gray-300">Signed in: {phone}</div>
      </div>

      <div className="flex items-center gap-2">
        <input
          aria-label="Search chatrooms"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chatrooms..."
          className="px-3 py-2 border rounded w-56 bg-white dark:bg-gray-800"
        />

        <button
          onClick={() => {
            setDark((s) => !s);
            toast.info(`Switched to ${!dark ? "dark" : "light"} mode`);
          }}
          className="px-3 py-2 border rounded"
        >
          {dark ? "🌙" : "☀️"}
        </button>

        <button
          onClick={() => {
            logout();
            toast.info("Logged out");
          }}
          className="px-3 py-2 border rounded hidden sm:inline"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
