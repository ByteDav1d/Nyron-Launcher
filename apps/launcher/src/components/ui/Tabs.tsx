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

/** Tab in the button skin: frameless until hovered, the active tab is a framed accent button. */
export function TabsTrigger({
  className,
  ...rest
}: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      data-variant="ghost"
      data-size="xs"
      className={cn("nyr-btn nyr-tab px-4", className)}
      {...rest}
    />
  );
}
