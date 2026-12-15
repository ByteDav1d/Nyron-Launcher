/*
 * Dropdown menu (Radix) in the reference menu look.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/CustomDropdown.tsx and
 * design-system.ts, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { DropdownMenu as Menu } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import { MENU_PANEL_CLASSES } from "./design-system";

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
        sideOffset={8}
        className={cn(
          MENU_PANEL_CLASSES,
          "z-(--nyr-z-dropdown) min-w-56 py-2 animate-fade-in-200",
          className,
        )}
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
  /** Marks the current choice (accent tint), like the reference dropdown's selected row. */
  selected?: boolean;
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
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <Menu.Item
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left font-minecraft text-sm outline-none transition-colors duration-150 select-none data-disabled:cursor-default data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
        destructive
          ? "text-red-400 data-highlighted:bg-red-500/15 data-highlighted:text-red-300"
          : selected
            ? "text-white"
            : "text-white/80 data-highlighted:bg-white/5 data-highlighted:text-white",
        className,
      )}
      style={{ backgroundColor: selected ? `${accent}20` : undefined, ...style }}
      {...rest}
    >
      {icon !== undefined && <span className="flex text-white/70">{icon}</span>}
      {children}
    </Menu.Item>
  );
}

export function DropdownMenuSeparator() {
  return <Menu.Separator className="mx-3 my-1.5 border-t border-white/10" />;
}

export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return (
    <Menu.Label className="px-4 py-1.5 font-smallcaps text-sm text-white/50">{children}</Menu.Label>
  );
}
