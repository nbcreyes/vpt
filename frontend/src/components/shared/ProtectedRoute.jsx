import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { authApi } from "../../api/auth.js";
import { FullPageSpinner } from "../ui/index.js";

export function ProtectedRoute({ children, requiredRole }) {
  const { user, accessToken, setAuth, clearAuth } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!accessToken) {
      setChecking(false);
      return;
    }

    // Decode JWT to check expiry
    try {
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      const expiresIn = payload.exp * 1000 - Date.now();

      if (expiresIn < 60_000) {
        // Within 60 seconds of expiry — refresh preemptively
        authApi
          .refresh()
          .then((res) => {
            setAuth(user, res.data.accessToken);
          })
          .catch(() => {
            clearAuth();
          })
          .finally(() => setChecking(false));
      } else {
        setChecking(false);
      }
    } catch {
      clearAuth();
      setChecking(false);
    }
  }, []);

  if (checking) return <FullPageSpinner />;
  if (!accessToken) return <Navigate to="/login" replace />;

  if (requiredRole) {
    const ROLE_RANK = { viewer: 0, manager: 1, admin: 2 };
    const userRank = ROLE_RANK[user?.role] ?? 0;
    const requiredRank = ROLE_RANK[requiredRole] ?? 0;
    if (userRank < requiredRank) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}