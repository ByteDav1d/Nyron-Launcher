import { Dialog } from "radix-ui";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import { Icon } from "./Icon";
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
  /** Extra classes for the panel (fixed heights, wider panels). */
  className?: string;
}

const MAX_WIDTH: Record<ModalSize, string> = {
  sm: "max-w-lg",
  md: "max-w-2xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  full: "max-w-[95vw]",
};

const PANEL =
  "glass-panel animate-pop-in fixed top-1/2 left-1/2 z-(--nyr-z-modal) flex max-h-[90vh] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg outline-none";

/** Accent glass; the raised panel also stands on a hard drop shadow. */
function panelColours(raised: boolean): CSSProperties {
  return {
    backgroundColor: "var(--accent-a20)",
    borderColor: "var(--accent-a80)",
    borderBottomColor: "var(--accent)",
    boxShadow: raised
      ? "0 10px 0 rgba(0,0,0,0.3), 0 15px 25px rgba(0,0,0,0.5), inset 0 1px 0 var(--accent-a40), inset 0 0 0 1px var(--accent-a20)"
      : "none",
  };
}

const HEADER_BAND = {
  borderColor: "var(--accent-a60)",
  backgroundColor: "var(--accent-a30)",
} as const;

/** Centred dialog with an accent header band, scrolling body and optional footer row. */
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
  className,
}: ModalProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="glass-scrim animate-fade-in-200 fixed inset-0 z-(--nyr-z-modal) bg-black/70 backdrop-blur-md" />
        <Dialog.Content
          style={panelColours(raised)}
          className={cn(
            PANEL,
            raised ? "border-2 border-b-4" : "border border-b-2",
            MAX_WIDTH[size],
            className,
          )}
        >
          {raised && (
            <span
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{ backgroundColor: "var(--accent-a80)" }}
            />
          )}
          <div
            style={HEADER_BAND}
            className="flex shrink-0 items-center gap-3 border-b-2 px-6 py-4"
          >
            {header !== undefined && (
              <span className="flex shrink-0 items-center text-white">{header}</span>
            )}
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate font-smallcaps text-lg text-white">
                {title}
              </Dialog.Title>
              <Dialog.Description
                className={
                  description === undefined
                    ? "sr-only"
                    : "mt-0.5 font-minecraft text-sm text-white/70"
                }
              >
                {description ?? title}
              </Dialog.Description>
            </div>
            {headerActions}
            <Dialog.Close asChild>
              <IconButton
                label={t("actions.close")}
                icon={<Icon icon="solar:close-circle-bold" />}
                size="sm"
              />
            </Dialog.Close>
          </div>
          <div className={cn("min-h-0 flex-1 overflow-y-auto", !flush && "px-6 py-5")}>
            {children}
          </div>
          {footer !== undefined && (
            <div className="shrink-0 px-6 pb-4">
              <div className="mb-4 border-t border-white/10" />
              <div className="flex items-center justify-end gap-2">{footer}</div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
