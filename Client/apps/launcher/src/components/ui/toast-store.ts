import { create } from "zustand";

export type ToastKind = "success" | "info" | "error";

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
  /** Optional single action (e.g. "Copy details"). */
  action?: { label: string; onClick: () => void };
}

/** At most this many toasts are visible at once (PROJECT_BRIEF 8.6). */
export const MAX_TOASTS = 3;

interface ToastState {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, "id">) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }].slice(-MAX_TOASTS) }));
  },
  dismiss: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },
}));

/** Imperative helper for non-component code. */
export const toast = {
  success: (title: string, description?: string) => {
    useToastStore.getState().push({ kind: "success", title, description });
  },
  info: (title: string, description?: string) => {
    useToastStore.getState().push({ kind: "info", title, description });
  },
  error: (title: string, description?: string, action?: ToastItem["action"]) => {
    useToastStore.getState().push({ kind: "error", title, description, action });
  },
};
