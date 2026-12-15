import { ChevronDown } from "lucide-react";
import { Collapsible as RadixCollapsible } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface CollapsibleProps {
  title: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Filter group of the right sidebar: uppercase title + chevron. */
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
      className={cn("nyr-card", className)}
      data-variant="flat"
    >
      <RadixCollapsible.Trigger className="group text-label flex h-11 w-full items-center justify-between px-3 text-white transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:bg-primary/15 disabled:cursor-not-allowed disabled:text-white/40">
        {title}
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="transition-transform duration-(--nyr-dur-fade) ease-nyr group-data-[state=open]:rotate-180"
        />
      </RadixCollapsible.Trigger>
      <RadixCollapsible.Content className="px-3 pb-3">{children}</RadixCollapsible.Content>
    </RadixCollapsible.Root>
  );
}
