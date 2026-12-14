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

/** Uppercase framed tab; the active tab gets the accent frame and raised edge. */
export function TabsTrigger({
  className,
  ...rest
}: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "text-button h-10 rounded-sm border border-border bg-bg-1 px-4 text-text-2 transition-[background-color,border-color,color,box-shadow] duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-border-strong enabled:hover:text-text-1 disabled:cursor-not-allowed disabled:opacity-45 data-[state=active]:border-primary data-[state=active]:bg-primary-soft data-[state=active]:text-text-1 data-[state=active]:shadow-[inset_0_-2px_0_var(--nyr-primary)]",
        className,
      )}
      {...rest}
    />
  );
}
