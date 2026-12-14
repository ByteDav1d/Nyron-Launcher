import { ChevronDown } from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Spinner } from "./Spinner";

export interface SplitButtonProps {
  label: string;
  subtitle?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** Determinate progress 0…1 rendered as a fill behind the label. */
  progress?: number;
  /** Items for the arrow part (DropdownMenuItem elements). Without items the arrow is hidden. */
  menu?: ReactNode;
  menuLabel?: string;
  menuDisabled?: boolean;
  size?: "md" | "hero";
  className?: string;
}

/** Main action plus an arrow part opening a menu (play button, install button). */
export function SplitButton({
  label,
  subtitle,
  onClick,
  disabled = false,
  loading = false,
  progress,
  menu,
  menuLabel,
  menuDisabled = false,
  size = "md",
  className,
}: SplitButtonProps) {
  const hero = size === "hero";
  const hasProgress = progress !== undefined;
  return (
    <div
      className={cn(
        "flex items-stretch rounded-sm border border-primary bg-bg-2/90 shadow-[var(--nyr-glow),inset_0_-2px_0_var(--nyr-primary)] backdrop-blur-sm",
        hero ? "h-16 w-[380px]" : "h-9",
        (disabled || loading) && "shadow-[inset_0_-2px_0_var(--nyr-primary)]",
        className,
      )}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          "relative flex min-w-0 flex-1 flex-col items-center justify-center overflow-hidden px-4 text-text-1 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:bg-bg-3 enabled:active:bg-primary-soft disabled:cursor-not-allowed",
          disabled && !loading && "opacity-60",
        )}
      >
        {hasProgress && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-primary-soft transition-[width] duration-(--nyr-dur-panel) ease-nyr"
            style={{ width: `${String(Math.round(Math.min(1, Math.max(0, progress)) * 100))}%` }}
          />
        )}
        <span
          className={cn(
            "relative flex items-center gap-2",
            hero ? "text-hero uppercase tracking-wider" : "text-button",
          )}
        >
          {loading && <Spinner size={hero ? 20 : 16} />}
          {label}
        </span>
        {subtitle !== undefined && (
          <span className="relative mt-0.5 max-w-full truncate text-small text-text-2">
            {subtitle}
          </span>
        )}
      </button>
      {menu !== undefined && (
        <Menu.Root>
          <Menu.Trigger
            disabled={menuDisabled}
            aria-label={menuLabel}
            className={cn(
              "flex items-center justify-center border-l border-primary/60 text-text-2 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:bg-bg-3 enabled:hover:text-text-1 disabled:cursor-not-allowed disabled:opacity-45 data-[state=open]:bg-primary-soft data-[state=open]:text-text-1",
              hero ? "w-16" : "w-9",
            )}
          >
            <ChevronDown size={hero ? 22 : 16} strokeWidth={1.75} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content
              align="end"
              sideOffset={6}
              className="animate-pop-in z-(--nyr-z-dropdown) min-w-56 rounded-sm border border-border-strong bg-bg-2 p-1 shadow-xl"
            >
              {menu}
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      )}
    </div>
  );
}
