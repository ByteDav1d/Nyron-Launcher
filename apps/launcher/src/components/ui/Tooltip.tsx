/*
 * Tooltip in the accent glass look.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/Tooltip.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher); positioning stays with Radix.
 */
import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactNode } from "react";

import { useThemeStore } from "@/features/theme/theme-store";

/** Delay before tooltips appear (PROJECT_BRIEF 8.6). */
export const TOOLTIP_DELAY_MS = 400;

export const TooltipProvider = RadixTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

export function Tooltip({ content, children, side = "bottom" }: TooltipProps) {
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="glass-panel z-(--nyr-z-tooltip) max-w-72 rounded-lg border-2 px-3 py-2 font-minecraft text-xs text-white backdrop-blur-md animate-fade-in-200"
          style={{ backgroundColor: `${accent}20`, borderColor: `${accent}60` }}
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
