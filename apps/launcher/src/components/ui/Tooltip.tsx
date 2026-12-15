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

/** Accent glass label (DESIGN-SPEC 10) around a single focusable/hoverable child. */
export function Tooltip({ content, children, side = "bottom" }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="glass-panel animate-fade-in z-(--nyr-z-tooltip) max-w-72 rounded-md border-2 border-primary/40 bg-primary/12 px-3 py-2 text-small text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.7)] text-shadow-hard-sm"
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
