import { createContext, useContext, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore.js";
import { toast } from "../store/toastStore.js";

const SocketContext = createContext(null);

export function RealtimeProvider({ children }) {
  const socketRef = useRef(null);
  const queryClient = useQueryClient();
  const { accessToken, clearAuth } = useAuthStore();

  useEffect(() => {
    if (!accessToken) return;

    // Use polling only in dev — Vite's proxy does not support WebSocket
    // upgrades reliably. In production, WebSocket works fine on the same
    // origin so we re-enable it there.
    const socket = io("http://localhost:5000", {
      auth: { token: accessToken },
      transports: import.meta.env.DEV ? ["polling"] : ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      withCredentials: true,
      forceNew: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.debug("[socket] connected via", socket.io.engine.transport.name);
    });

    socket.on("connect_error", async (err) => {
      console.debug("[socket] connect_error:", err.message);
      if (
        err.message === "Invalid token" ||
        err.message === "Authentication required"
      ) {
        try {
          const { authApi } = await import("../api/auth.js");
          const res = await authApi.refresh();
          useAuthStore
            .getState()
            .setAuth(useAuthStore.getState().user, res.data.accessToken);
          socket.auth.token = res.data.accessToken;
          socket.connect();
        } catch {
          clearAuth();
        }
      }
    });

    socket.on("po:created", () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    });

    socket.on("po:submitted", () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    socket.on("po:approved", ({ poNumber }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`PO ${poNumber} approved`);
    });

    socket.on("po:rejected", ({ poNumber, reason }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.error(`PO ${poNumber} rejected: ${reason}`);
    });

    socket.on("po:status_changed", ({ poId }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", poId] });
    });

    socket.on("po:invoice_added", ({ poId }) => {
      queryClient.invalidateQueries({ queryKey: ["order", poId] });
    });

    socket.on("payment:completed", ({ poId, poNumber, amount, currency }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", poId] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success(
        `Payment of ${currency} ${amount} completed for PO ${poNumber}`
      );
    });

    socket.on("vendor:created", () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
    });

    socket.on("vendor:updated", () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
    });

    socket.on("vendor:blacklisted", ({ name }) => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.warning(`Vendor ${name} has been blacklisted`);
    });

    socket.on("stats:updated", (data) => {
      queryClient.setQueryData(["stats"], data);
    });

    socket.on("disconnect", (reason) => {
      console.debug("[socket] disconnected:", reason);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SocketContext.Provider value={socketRef}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext)?.current ?? null;
}