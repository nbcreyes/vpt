import { useAuthStore } from "../store/authStore.js";
import { authApi } from "../api/auth.js";
import { queryClient } from "../providers/QueryProvider.jsx";

export function useAuth() {
  const { user, accessToken, setAuth, clearAuth } = useAuthStore();

  async function logout() {
    try {
      await authApi.logout();
    } catch {
      // Continue regardless
    }
    clearAuth();
    queryClient.clear();
    window.location.href = "/login";
  }

  return {
    user,
    accessToken,
    isAuthenticated: !!accessToken,
    isAdmin: user?.role === "admin",
    isManager: user?.role === "manager" || user?.role === "admin",
    setAuth,
    clearAuth,
    logout,
  };
}