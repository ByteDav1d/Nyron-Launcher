import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

/** Tab state container (Radix); pair with {@link TabsList} and {@link TabsContent}. */
export const Tabs = RadixTabs.Root;
export const TabsContent = RadixTabs.Content;

/** Dark chip; the chosen tab gets an accent frame and a light accent fill. */
const CHIP = [
  "flex items-center gap-2 rounded-lg border-2 border-white/10 bg-black/30 px-3 py-1 font-smallcaps text-lg text-white/70 transition-all duration-200 outline-none",
  "hover:border-white/20 hover:bg-black/40 focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-50",
  "data-[state=active]:border-[var(--accent)] data-[state=active]:bg-[rgba(var(--accent-rgb),0.125)] data-[state=active]:text-white",
].join(" ");

/** Row of tab chips that wraps when space runs out. */
export function TabsList({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List {...rest} className={cn("flex flex-wrap items-center gap-2", className)} />
  );
}

export function TabsTrigger({
  className,
  ...rest
}: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return <RadixTabs.Trigger {...rest} className={cn(CHIP, className)} />;
}
