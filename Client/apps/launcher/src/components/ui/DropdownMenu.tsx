import { DropdownMenu as Menu } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { MENU_FRAME } from "./control-sizes";

/** Menu state container and its trigger (Radix). */
export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

/** Floating menu panel, 8px below its trigger. */
export function DropdownMenuContent({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={8}
        {...rest}
        className={cn(
          MENU_FRAME,
          "z-(--nyr-z-dropdown) min-w-56 py-2 animate-fade-in-200",
          className,
        )}
      >
        {children}
      </Menu.Content>
    </Menu.Portal>
  );
}

export interface DropdownMenuItemProps extends ComponentPropsWithRef<typeof Menu.Item> {
  icon?: ReactNode;
  /** Red entry for removing things. */
  destructive?: boolean;
  /** Marks the current choice with an accent tint. */
  selected?: boolean;
}

const ROW =
  "flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left font-minecraft text-sm outline-none transition-colors duration-150 select-none data-disabled:cursor-default data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0";

function rowTone(destructive: boolean, selected: boolean): string {
  if (destructive)
    return "text-red-400 data-highlighted:bg-red-500/15 data-highlighted:text-red-300";
  if (selected) return "text-white";
  return "text-white/80 data-highlighted:bg-white/5 data-highlighted:text-white";
}

export function DropdownMenuItem({
  icon,
  destructive = false,
  selected = false,
  className,
  style,
  children,
  ...rest
}: DropdownMenuItemProps) {
  const tint = selected ? { backgroundColor: "var(--accent-a20)" } : undefined;
  return (
    <Menu.Item
      {...rest}
      style={{ ...tint, ...style }}
      className={cn(ROW, rowTone(destructive, selected), className)}
    >
      {icon !== undefined && <span className="flex text-white/70">{icon}</span>}
      {children}
    </Menu.Item>
  );
}

/** Thin line between groups of entries. */
export function DropdownMenuSeparator() {
  return <Menu.Separator className="mx-3 my-1.5 border-t border-white/10" />;
}

/** Small dimmed heading above a group of entries. */
export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return (
    <Menu.Label className="px-4 py-1.5 font-smallcaps text-sm text-white/50">{children}</Menu.Label>
  );
}
