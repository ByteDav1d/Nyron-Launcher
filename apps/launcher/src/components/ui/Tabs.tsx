/*
 * Tabs (Radix) in the reference group-tab look: framed small-caps buttons, the active one with
 * an accent frame and tint.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/GroupTabs.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

export const Tabs = RadixTabs.Root;
export const TabsContent = RadixTabs.Content;

export function TabsList({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List className={cn("flex flex-wrap items-center gap-2", className)} {...rest} />
  );
}

export function TabsTrigger({
  className,
  ...rest
}: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "flex items-center gap-2 rounded-lg border-2 border-white/10 bg-black/30 px-3 py-1 font-smallcaps text-lg text-white/70 transition-all duration-200 outline-none hover:border-white/20 hover:bg-black/40 focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=active]:border-[var(--accent)] data-[state=active]:bg-[rgba(var(--accent-rgb),0.125)] data-[state=active]:text-white",
        className,
      )}
      {...rest}
    />
  );
}
