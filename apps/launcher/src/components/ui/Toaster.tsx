import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { Toast } from "radix-ui";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import { type ToastKind, useToastStore } from "./toast-store";

const ICONS: Record<ToastKind, typeof Info> = {
  success: CircleCheck,
  info: Info,
  error: CircleAlert,
};

const TONES: Record<ToastKind, string> = {
  success: "text-success",
  info: "text-primary",
  error: "text-danger",
};

/** Bottom-right toast stack. Mount once inside the providers. */
export function Toaster() {
  const { t } = useTranslation();
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <Toast.Provider swipeDirection="right" duration={5000}>
      {toasts.map((item) => {
        const Icon = ICONS[item.kind];
        return (
          <Toast.Root
            key={item.id}
            type={item.kind === "error" ? "foreground" : "background"}
            duration={item.kind === "error" ? 9000 : 5000}
            onOpenChange={(open) => {
              if (!open) dismiss(item.id);
            }}
            className="animate-pop-in flex items-start gap-3 rounded-sm border border-border-strong bg-bg-2 p-3 shadow-2xl"
          >
            <Icon
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className={cn("mt-0.5 shrink-0", TONES[item.kind])}
            />
            <div className="min-w-0 flex-1">
              <Toast.Title className="font-display text-[14px] text-text-1">
                {item.title}
              </Toast.Title>
              {item.description !== undefined && (
                <Toast.Description className="mt-1 text-small text-text-2">
                  {item.description}
                </Toast.Description>
              )}
              {item.action !== undefined && (
                <Toast.Action
                  altText={item.action.label}
                  onClick={item.action.onClick}
                  className="text-label mt-2 rounded-sm border border-border-strong px-2 py-1 text-text-1 hover:bg-bg-3"
                >
                  {item.action.label}
                </Toast.Action>
              )}
            </div>
            <Toast.Close
              aria-label={t("actions.close")}
              className="flex size-6 shrink-0 items-center justify-center rounded-sm text-text-3 hover:bg-bg-3 hover:text-text-1"
            >
              <X size={14} strokeWidth={1.75} />
            </Toast.Close>
          </Toast.Root>
        );
      })}
      <Toast.Viewport className="fixed right-4 bottom-4 z-(--nyr-z-toast) flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-2 outline-none" />
    </Toast.Provider>
  );
}
