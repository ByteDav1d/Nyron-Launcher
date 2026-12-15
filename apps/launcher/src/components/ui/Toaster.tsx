/*
 * Glass toasts at the top right.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/GlobalToaster.tsx and
 * design-system.ts, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher); the queue
 * and accessibility stay with Radix Toast.
 */
import { Toast } from "radix-ui";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { useThemeStore } from "@/features/theme/theme-store";

import { Icon } from "./Icon";
import { type ToastKind, useToastStore } from "./toast-store";

const ICONS: Record<ToastKind, string> = {
  success: "solar:check-circle-bold",
  info: "solar:info-circle-bold",
  error: "solar:danger-circle-bold",
};

function toneStyle(kind: ToastKind, accent: string): CSSProperties {
  switch (kind) {
    case "success":
      return {
        backgroundColor: "rgba(16, 185, 129, 0.3)",
        borderColor: "rgba(16, 185, 129, 0.8)",
        borderBottomColor: "#059669",
        color: "#d1fae5",
      };
    case "error":
      return {
        backgroundColor: "rgba(239, 68, 68, 0.3)",
        borderColor: "rgba(239, 68, 68, 0.8)",
        borderBottomColor: "#dc2626",
        color: "#fee2e2",
      };
    case "info":
      return {
        backgroundColor: `${accent}30`,
        borderColor: `${accent}80`,
        borderBottomColor: accent,
        color: "#ffffff",
      };
  }
}

/** Mount once inside the providers. */
export function Toaster() {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor.value);
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <Toast.Provider swipeDirection="right" duration={5000}>
      {toasts.map((item) => (
        <Toast.Root
          key={item.id}
          type={item.kind === "error" ? "foreground" : "background"}
          duration={item.kind === "error" ? 9000 : 5000}
          onOpenChange={(open) => {
            if (!open) dismiss(item.id);
          }}
          className="glass-panel flex min-w-[300px] items-start gap-3 rounded-lg border border-b-2 px-5 py-3 font-smallcaps tracking-wider backdrop-blur-[8px] text-shadow-sm transition-all duration-200 data-[state=closed]:animate-[toast-slide-out_0.25s_ease-in_forwards] data-[state=open]:animate-[toast-slide-in_0.4s_cubic-bezier(0.22,1.2,0.36,1)_forwards]"
          style={toneStyle(item.kind, accent)}
        >
          <Icon icon={ICONS[item.kind]} width={20} height={20} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <Toast.Title className="text-sm leading-5">{item.title}</Toast.Title>
            {item.description !== undefined && (
              <Toast.Description className="mt-1 font-minecraft text-xs tracking-normal opacity-80">
                {item.description}
              </Toast.Description>
            )}
            {item.action !== undefined && (
              <Toast.Action altText={item.action.label} asChild>
                <button
                  type="button"
                  onClick={item.action.onClick}
                  className="mt-2 rounded-md border border-white/20 bg-black/30 px-3 py-1 font-smallcaps text-xs text-white transition-colors hover:bg-black/40"
                >
                  {item.action.label}
                </button>
              </Toast.Action>
            )}
          </div>
          <Toast.Close
            aria-label={t("actions.close")}
            className="flex h-6 w-6 shrink-0 items-center justify-center text-white/60 transition-colors duration-200 hover:text-white"
          >
            <Icon icon="solar:close-circle-bold" width={16} height={16} />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed top-24 right-6 z-(--nyr-z-toast) flex w-[360px] max-w-[calc(100vw-48px)] flex-col gap-2 outline-none" />
    </Toast.Provider>
  );
}
