import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useTenantStore = create(
  persist(
    (set) => ({
      tenant: null,
      setTenant: (tenant) => set({ tenant }),
      clearTenant: () => set({ tenant: null }),
    }),
    {
      name: "vpt-tenant",
    }
  )
);