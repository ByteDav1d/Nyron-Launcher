import { Toast } from "radix-ui";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "./Icon";
import { type ToastItem, type ToastKind, useToastStore } from "./toast-store";

/** Icon, colours and display time per kind; info follows the accent. */
const KINDS: Record<ToastKind, { icon: string; colours: CSSProperties; ms: number }> = {
  success: {
    icon: "solar:check-circle-bold",
    ms: 5000,
    colours: {
      backgroundColor: "rgba(16, 185, 129, 0.3)",
      borderColor: "rgba(16, 185, 129, 0.8)",
      borderBottomColor: "#059669",
      color: "#d1fae5",
    },
  },
  error: {
    icon: "solar:danger-circle-bold",
    ms: 9000,
    colours: {
      backgroundColor: "rgba(239, 68, 68, 0.3)",
      borderColor: "rgba(239, 68, 68, 0.8)",
      borderBottomColor: "#dc2626",
      color: "#fee2e2",
    },
  },
  info: {
    icon: "solar:info-circle-bold",
    ms: 5000,
    colours: {
      backgroundColor: "var(--accent-a30)",
      borderColor: "var(--accent-a80)",
      borderBottomColor: "var(--accent)",
      color: "#ffffff",
    },
  },
};

const CARD =
  "glass-panel flex min-w-[300px] items-start gap-3 rounded-lg border border-b-2 px-5 py-3 font-smallcaps tracking-wider backdrop-blur-[8px] text-shadow-sm transition-all duration-200 data-[state=closed]:animate-[toast-slide-out_0.25s_ease-in_forwards] data-[state=open]:animate-[toast-slide-in_0.4s_cubic-bezier(0.22,1.2,0.36,1)_forwards]";

function Notice({ item, onGone }: { item: ToastItem; onGone: () => void }) {
  const { t } = useTranslation();
  const kind = KINDS[item.kind];
  return (
    <Toast.Root
      type={item.kind === "error" ? "foreground" : "background"}
      duration={kind.ms}
      onOpenChange={(open) => {
        if (!open) onGone();
      }}
      style={kind.colours}
      className={CARD}
    >
      <Icon icon={kind.icon} width={20} height={20} className="mt-0.5 shrink-0" />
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
  );
}

/** Stack of notices in the top right corner; swipe right or wait to close them. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);
  return (
    <Toast.Provider swipeDirection="right" duration={5000}>
      {toasts.map((item) => (
        <Notice
          key={item.id}
          item={item}
          onGone={() => {
            dismiss(item.id);
          }}
        />
      ))}
      <Toast.Viewport className="fixed top-24 right-6 z-(--nyr-z-toast) flex w-[360px] max-w-[calc(100vw-48px)] flex-col gap-2 outline-none" />
    </Toast.Provider>
  );
}
