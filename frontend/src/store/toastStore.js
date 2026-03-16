import { create } from "zustand";

let nextId = 1;

export const useToastStore = create((set) => ({
  toasts: [],

  addToast: ({ message, type = "info", duration = 4000 }) => {
    const id = nextId++;
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }));
    // Auto-remove after duration
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);
    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

// Standalone helper — call toast.success("msg") anywhere without hooks
export const toast = {
  success: (message) =>
    useToastStore.getState().addToast({ message, type: "success" }),
  error: (message) =>
    useToastStore.getState().addToast({ message, type: "error" }),
  info: (message) =>
    useToastStore.getState().addToast({ message, type: "info" }),
  warning: (message) =>
    useToastStore.getState().addToast({ message, type: "warning" }),
};