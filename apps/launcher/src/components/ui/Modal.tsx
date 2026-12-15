import { CircleX } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import { IconButton } from "./IconButton";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Element shown before the title in the header band (icon, logo). */
  header?: ReactNode;
  /** Controls at the right of the header, before the close button. */
  headerActions?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  /** Raised 3D panel (welcome, important confirmations). */
  raised?: boolean;
  /** Body without padding (lists, galleries that bring their own). */
  flush?: boolean;
}

const WIDTH: Record<ModalSize, string> = {
  sm: "max-w-lg",
  md: "max-w-2xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  full: "max-w-[95vw]",
};

/**
 * Glass dialog (DESIGN-SPEC 10): dimmed and blurred backdrop, accent glass panel with a
 * 2 px bottom edge, header band with pixel title and close button. Esc, the close button and
 * a click on the backdrop close it; focus is trapped while open.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  header,
  headerActions,
  children,
  footer,
  size = "md",
  raised = false,
  flush = false,
}: ModalProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="glass-scrim animate-fade-in fixed inset-0 z-(--nyr-z-modal)" />
        <Dialog.Content
          className={cn(
            "glass-panel animate-pop-in fixed top-1/2 left-1/2 z-(--nyr-z-modal) flex max-h-[90vh] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-md border border-b-2 border-primary/50 border-b-primary bg-primary/12 outline-none",
            raised &&
              "border-2 border-b-4 shadow-[var(--nyr-shadow-3d-xl),var(--nyr-inner-3d)] before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-primary/50",
            WIDTH[size],
          )}
        >
          <div className="flex shrink-0 items-center gap-3 border-b-2 border-primary/40 bg-primary/20 px-6 py-4">
            {header !== undefined && (
              <span className="flex shrink-0 items-center text-white">{header}</span>
            )}
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate font-display text-lg leading-6 tracking-wide text-white text-shadow-hard-sm">
                {title}
              </Dialog.Title>
              {description !== undefined ? (
                <Dialog.Description className="mt-0.5 text-small text-white/70">
                  {description}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            {headerActions}
            <Dialog.Close asChild>
              <IconButton
                label={t("actions.close")}
                icon={<CircleX size={20} strokeWidth={2} />}
                className="-mr-2 size-9"
              />
            </Dialog.Close>
          </div>
          <div className={cn("min-h-0 flex-1 overflow-y-auto", !flush && "px-6 py-5")}>
            {children}
          </div>
          {footer !== undefined && (
            <div className="shrink-0 px-6 pb-4">
              <div className="mb-4 border-t border-hairline" />
              <div className="flex items-center justify-end gap-2">{footer}</div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
