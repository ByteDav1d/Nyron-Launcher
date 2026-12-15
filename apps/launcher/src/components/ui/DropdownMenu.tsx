import { DropdownMenu as Menu } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

export function DropdownMenuContent({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={6}
        className={cn("nyr-glass animate-pop-in z-(--nyr-z-dropdown) min-w-48 p-1", className)}
        {...rest}
      >
        {children}
      </Menu.Content>
    </Menu.Portal>
  );
}

export interface DropdownMenuItemProps extends ComponentPropsWithRef<typeof Menu.Item> {
  icon?: ReactNode;
  destructive?: boolean;
}

export function DropdownMenuItem({
  icon,
  destructive = false,
  className,
  children,
  ...rest
}: DropdownMenuItemProps) {
  return (
    <Menu.Item
      className={cn(
        "flex h-9 cursor-default items-center gap-2.5 rounded-sm px-2.5 text-body outline-none select-none data-disabled:opacity-45 data-highlighted:bg-primary/25",
        destructive ? "text-danger data-highlighted:bg-danger/20" : "text-white",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </Menu.Item>
  );
}

export function DropdownMenuSeparator() {
  return <Menu.Separator className="my-1 h-px bg-hairline" />;
}

export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return <Menu.Label className="text-label px-2.5 py-1.5 text-white/50">{children}</Menu.Label>;
}
