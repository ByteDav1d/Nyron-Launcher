import { Icon } from "@/components/ui/Icon";
import { DropdownMenu as Menu } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Spinner } from "./Spinner";
import { type Tone, toneAttr } from "./tone";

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
  /** `md`: 42 px (lists), `lg`: 50 px, `hero`: 80 px launch control (design kit 7). */
  size?: "md" | "lg" | "hero";
  tone?: Tone;
  className?: string;
}

const HEIGHT = { md: "h-[42px]", lg: "h-[50px]", hero: "h-20" } as const;
const ARROW = { md: "w-[42px]", lg: "w-[50px]", hero: "w-16" } as const;

/**
 * Main action plus an arrow part opening a menu (launch, install). Both parts are raised 3D
 * buttons that touch: inner corners square, a light hairline between them (design kit 7).
 */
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
  tone = "accent",
  className,
}: SplitButtonProps) {
  const hero = size === "hero";
  const hasProgress = progress !== undefined;
  return (
    <div className={cn("nyr-split", HEIGHT[size], hero && "w-80", className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        data-variant="3d"
        data-tone={toneAttr(tone)}
        className="nyr-btn min-w-0 flex-1 flex-col px-4"
      >
        {hasProgress && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-white/12 transition-[width] duration-(--nyr-dur-panel) ease-nyr"
            style={{ width: `${String(Math.round(Math.min(1, Math.max(0, progress)) * 100))}%` }}
          />
        )}
        <span className="nyr-btn-content flex-col gap-0.5">
          <span
            className={cn(
              "flex items-center gap-2",
              hero
                ? "text-3xl leading-8 tracking-wider"
                : size === "lg"
                  ? "text-[15px]"
                  : "text-[13px]",
            )}
          >
            {loading && <Spinner size={hero ? 22 : 16} className="text-current" />}
            {label}
          </span>
          {subtitle !== undefined && (
            <span
              className={cn(
                "max-w-full truncate font-mono tracking-normal normal-case text-white/70",
                hero ? "text-[12px]" : "text-[10px]",
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
      </button>
      {menu !== undefined && (
        <Menu.Root>
          <Menu.Trigger
            disabled={menuDisabled}
            aria-label={menuLabel}
            data-variant="3d"
            data-tone={toneAttr(tone)}
            className={cn("nyr-btn px-0", ARROW[size])}
          >
            <span className="nyr-btn-content">
              <Icon
                icon="solar:alt-arrow-down-bold"
                width={hero ? 24 : 16}
                height={hero ? 24 : 16}
              />
            </span>
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content
              align="end"
              sideOffset={8}
              className="nyr-glass animate-pop-in z-(--nyr-z-dropdown) min-w-56 p-1"
            >
              {menu}
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      )}
    </div>
  );
}
