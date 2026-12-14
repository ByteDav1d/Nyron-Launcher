import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactNode } from "react";

/** Delay before tooltips appear (PROJECT_BRIEF 8.6). */
export const TOOLTIP_DELAY_MS = 400;

export const TooltipProvider = RadixTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

/** Wraps a single focusable/hoverable child. */
export function Tooltip({ content, children, side = "bottom" }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="animate-fade-in z-(--nyr-z-tooltip) max-w-72 rounded-sm border border-border-strong bg-bg-0 px-2.5 py-1.5 text-small text-text-1 shadow-lg"
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
