import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactNode } from "react";

/** Hover time before a tooltip opens. */
export const TOOLTIP_DELAY_MS = 400;

/** Shared timing for all tooltips; mounted once near the root. */
export const TooltipProvider = RadixTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  /** The element that shows the tooltip; it must accept a ref. */
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

/** Accent-tinted glass bubble next to its trigger. */
const BUBBLE = { backgroundColor: "var(--accent-a20)", borderColor: "var(--accent-a60)" } as const;

/** Short hint shown on hover or focus. */
export function Tooltip({ content, children, side = "bottom" }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={8}
          collisionPadding={8}
          style={BUBBLE}
          className="glass-panel z-(--nyr-z-tooltip) max-w-72 rounded-lg border-2 px-3 py-2 font-minecraft text-xs text-white backdrop-blur-md animate-fade-in-200"
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
