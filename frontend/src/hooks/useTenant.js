import { useTenantStore } from "../store/tenantStore.js";

export function useTenant() {
  return useTenantStore((state) => state.tenant);
}