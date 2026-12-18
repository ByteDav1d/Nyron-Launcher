import type { CSSProperties, ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

interface NavButtonProps extends ComponentPropsWithRef<"button"> {
  icon: ReactNode;
  isActive?: boolean;
  /** Small caption under the icon (setting "navigation labels"). */
  label?: ReactNode;
}

/** The current page's tile stands raised in accent glass; the others are bare icons. */
const RAISED: CSSProperties = {
  color: "#ffffff",
  backgroundColor: "var(--accent-a40)",
  borderColor: "var(--accent-a90)",
  borderTopColor: "var(--accent-hover)",
  borderBottomColor: "var(--accent)",
  boxShadow:
    "0 6px 0 rgba(0,0,0,0.25), 0 8px 15px rgba(0,0,0,0.3), inset 0 1px 0 var(--accent-hover-a40), inset 0 0 0 1px var(--accent-a20)",
};
const BARE: CSSProperties = { color: "#ffffff90", borderColor: "transparent" };

const TILE = [
  "relative flex w-16 items-center justify-center overflow-hidden rounded-md border-2 border-b-4 border-transparent font-smallcaps text-white transition-all duration-300 text-shadow-sm",
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
  "hover:-translate-y-[2px] hover:brightness-110 active:brightness-90",
].join(" ");

/** Square tile in the sidebar: icon, optional caption, lifted while hovered. */
export function NavButton({ className, icon, isActive = false, label, ...rest }: NavButtonProps) {
  return (
    <button
      type="button"
      style={isActive ? RAISED : BARE}
      className={cn(
        TILE,
        label ? "py-2" : "h-16",
        isActive
          ? "shadow-[0_6px_0_rgba(0,0,0,0.25),0_8px_15px_rgba(0,0,0,0.3)] active:translate-y-[2px]"
          : "active:translate-y-[1px]",
        className,
      )}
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
