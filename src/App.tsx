import React from "react";
import { useAuthStore } from "./store/useAuthStore";
import LoginPage from "./pages/Login";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <div className="min-h-screen">
      {isAuthenticated ? <Dashboard /> : <LoginPage />}
    </div>
  );
}
