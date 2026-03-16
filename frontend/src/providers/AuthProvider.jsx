import { useEffect } from "react";
import { useAuthStore } from "../store/authStore.js";
import { useTenantStore } from "../store/tenantStore.js";
import { authApi } from "../api/auth.js";

export function AuthProvider({ children }) {
  const { accessToken, setAuth, clearAuth } = useAuthStore();
  const setTenant = useTenantStore((s) => s.setTenant);

  useEffect(() => {
    if (!accessToken) return;

    // Small delay lets Zustand persist finish rehydrating from
    // localStorage before the /auth/me request fires — otherwise
    // the X-Tenant-Slug header is missing on the first request
    setTimeout(() => {
      authApi
        .me()
        .then((res) => {
          setAuth(res.data.user, accessToken);
          if (res.data.tenant) setTenant(res.data.tenant);
        })
        .catch(() => {
          clearAuth();
        });
    }, 50);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return children;
}