import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Element shown above the title (e.g. the logo). */
  header?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
}

/** Centred dialog: Esc closes, focus is trapped, background is dimmed. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  header,
  children,
  footer,
  size = "md",
}: ModalProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade-in fixed inset-0 z-(--nyr-z-modal) bg-overlay" />
        <Dialog.Content
          className={cn(
            "animate-pop-in fixed top-1/2 left-1/2 z-(--nyr-z-modal) flex max-h-[calc(100vh-64px)] w-[calc(100vw-64px)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-md border border-border-strong bg-bg-2 shadow-2xl",
            size === "md" ? "max-w-[560px]" : "max-w-[800px]",
          )}
        >
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="min-w-0 flex-1">
              {header}
              <Dialog.Title className="text-title text-text-1">{title}</Dialog.Title>
              {description !== undefined ? (
                <Dialog.Description className="mt-2 text-body text-text-2">
                  {description}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label={t("actions.close")}
              className="-mt-1 -mr-2 flex size-8 shrink-0 items-center justify-center rounded-sm text-text-3 hover:bg-bg-3 hover:text-text-1"
            >
              <X size={18} strokeWidth={1.75} />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer !== undefined && (
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
