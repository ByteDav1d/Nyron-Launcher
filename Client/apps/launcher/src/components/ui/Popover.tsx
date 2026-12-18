import { Popover as RadixPopover } from "radix-ui";
import type { ReactNode } from "react";

export interface PopoverProps {
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
}

/** Anchored panel (notification centre, running instances). */
export function Popover({ trigger, title, children, align = "end" }: PopoverProps) {
  return (
    <RadixPopover.Root>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          align={align}
          sideOffset={8}
          collisionPadding={12}
          aria-label={title}
          className="nyr-glass animate-pop-in z-(--nyr-z-dropdown) w-80 overflow-hidden"
        >
          <header className="text-label border-b border-primary/25 bg-primary/10 px-3 py-2.5 text-white/80">
            {title}
          </header>
          <div className="max-h-96 overflow-y-auto">{children}</div>
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
