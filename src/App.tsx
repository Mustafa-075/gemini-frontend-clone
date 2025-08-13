import { useAuthStore } from "./store/useAuthStore";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/Login";

export default function App() {
  const isLoggedIn = useAuthStore((s) => !!s.phoneNumber);

  // Render the appropriate page based on authentication state
  return isLoggedIn ? <Dashboard /> : <LoginPage />;
}
