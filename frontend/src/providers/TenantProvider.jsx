import { createContext, useContext, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { tenantApi } from "../api/tenant.js";
import { useTenantStore } from "../store/tenantStore.js";
import { useAuthStore } from "../store/authStore.js";

const TenantContext = createContext(null);

export function TenantProvider({ children }) {
  const { tenant, setTenant } = useTenantStore();
  const accessToken = useAuthStore((state) => state.accessToken);

  const { data } = useQuery({
    queryKey: ["tenant"],
    queryFn: () => tenantApi.getMe().then((r) => r.data),
    enabled: !!accessToken,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (data) setTenant(data);
  }, [data, setTenant]);

  return (
    <TenantContext.Provider value={tenant}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}