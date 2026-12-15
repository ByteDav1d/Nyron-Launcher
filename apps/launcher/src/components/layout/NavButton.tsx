/*
 * Adapted from the NoRisk Client launcher (src/components/ui/nav/NavButton.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import type { CSSProperties, ComponentPropsWithRef, ReactNode } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

interface NavButtonProps extends ComponentPropsWithRef<"button"> {
  icon: ReactNode;
  isActive?: boolean;
  label?: ReactNode;
}

export function NavButton({ className, icon, isActive = false, label, ...rest }: NavButtonProps) {
  const accent = useThemeStore((state) => state.accentColor);
  const main = accent.value;
  const light = accent.hoverValue;

  const activeStyle: CSSProperties = {
    backgroundColor: `${main}40`,
    borderColor: `${main}90`,
    borderTopColor: light,
    borderBottomColor: main,
    boxShadow: `0 6px 0 rgba(0,0,0,0.25), 0 8px 15px rgba(0,0,0,0.3), inset 0 1px 0 ${light}40, inset 0 0 0 1px ${main}20`,
    color: "#ffffff",
  };

  return (
    <button
      type="button"
      className={cn(
        "relative flex w-16 items-center justify-center overflow-hidden rounded-md border-2 border-b-4 border-transparent font-smallcaps text-white transition-all duration-300 text-shadow-sm",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
        label ? "py-2" : "h-16",
        isActive
          ? "shadow-[0_6px_0_rgba(0,0,0,0.25),0_8px_15px_rgba(0,0,0,0.3)] hover:-translate-y-[2px] active:translate-y-[2px]"
          : "hover:-translate-y-[2px] active:translate-y-[1px]",
        "hover:brightness-110 active:brightness-90",
        className,
      )}
      style={isActive ? activeStyle : { color: "#ffffff90", borderColor: "transparent" }}
      {...rest}
    >
      <span
        className={cn(
          "absolute inset-0 bg-gradient-radial from-white/30 via-transparent to-transparent",
          isActive ? "opacity-30" : "opacity-0 transition-opacity duration-300",
        )}
      />
      <span className="relative z-10 flex flex-col items-center justify-center gap-1">
        <span className="flex h-8 w-8 items-center justify-center">{icon}</span>
        {label !== undefined && (
          <span className="text-center font-smallcaps text-xs leading-tight whitespace-nowrap [text-shadow:none]">
            {label}
          </span>
        )}
      </span>
    </button>
  );
}
