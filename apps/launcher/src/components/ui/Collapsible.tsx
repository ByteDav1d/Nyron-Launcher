/*
 * Filter accordion of the rail.
 * Visuals adapted from the NoRisk Client launcher (src/components/modrinth/v2/
 * ModrinthFilterSidebarV2.tsx, AccordionItem, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { Collapsible as RadixCollapsible } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Icon } from "./Icon";

export interface CollapsibleProps {
  title: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Collapsible({
  title,
  children,
  defaultOpen = false,
  disabled = false,
  className,
}: CollapsibleProps) {
  return (
    <RadixCollapsible.Root
      defaultOpen={defaultOpen}
      disabled={disabled}
      className={cn(
        "relative overflow-hidden rounded-lg border border-white/10 bg-black/20 transition-all duration-300 hover:border-white/20",
        className,
      )}
    >
      <RadixCollapsible.Trigger className="group relative z-10 flex w-full items-center justify-between px-3 py-2.5 text-left font-smallcaps text-base text-white transition-colors hover:bg-white/5 focus:outline-none disabled:cursor-not-allowed disabled:text-white/40 data-[state=open]:border-b data-[state=open]:border-white/10">
        <span className="mr-2 truncate">{title}</span>
        <Icon
          icon="solar:alt-arrow-down-bold"
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </RadixCollapsible.Trigger>
      <RadixCollapsible.Content className="relative z-10 p-2 text-sm">
        {children}
      </RadixCollapsible.Content>
    </RadixCollapsible.Root>
  );
}
