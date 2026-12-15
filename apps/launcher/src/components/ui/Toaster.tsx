import { CircleAlert, CircleCheck, CircleX, Info } from "lucide-react";
import { Toast } from "radix-ui";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import { type ToastKind, useToastStore } from "./toast-store";

const ICONS: Record<ToastKind, typeof Info> = {
  success: CircleCheck,
  info: Info,
  error: CircleAlert,
};

/** Tone per kind: accent for info, green/red for the outcome toasts. */
const TONE: Record<ToastKind, string | undefined> = {
  success: "success",
  info: undefined,
  error: "danger",
};

/**
 * Glass toasts top right under the header (DESIGN-SPEC 10): tone frame with a 2 px bottom edge,
 * min. 300 px, slide in from the right edge and out again. Mount once inside the providers.
 */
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
            data-tone={TONE[item.kind]}
            className="nyr-toast flex min-w-[300px] items-start gap-3 p-3 text-white"
          >
            <Icon
              size={20}
              strokeWidth={2}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-(--t-light)"
            />
            <div className="min-w-0 flex-1">
              <Toast.Title className="font-display text-[14px] leading-5 tracking-wide text-shadow-hard-sm">
                {item.title}
              </Toast.Title>
              {item.description !== undefined && (
                <Toast.Description className="mt-1 text-small text-white/75">
                  {item.description}
                </Toast.Description>
              )}
              {item.action !== undefined && (
                <Toast.Action altText={item.action.label} asChild>
                  <button
                    type="button"
                    onClick={item.action.onClick}
                    className="nyr-btn mt-2 h-7 px-2.5 text-[11px]"
                  >
                    <span className="nyr-btn-content">{item.action.label}</span>
                  </button>
                </Toast.Action>
              )}
            </div>
            <Toast.Close
              aria-label={t("actions.close")}
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-sm text-white/60 transition-colors duration-(--nyr-dur-hover) hover:text-white",
              )}
            >
              <CircleX size={16} strokeWidth={2} />
            </Toast.Close>
          </Toast.Root>
        );
      })}
      <Toast.Viewport className="fixed top-24 right-6 z-(--nyr-z-toast) flex w-[360px] max-w-[calc(100vw-48px)] flex-col gap-2 outline-none" />
    </Toast.Provider>
  );
}
