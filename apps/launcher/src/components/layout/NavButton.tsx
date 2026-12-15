import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Visual of a sidebar tile (design kit 4). Rendered inside a `NavLink`/button, which owns
 * focus and the hover/press state (`group`).
 * - Active: accent 25 % fill, accent frame with light top and dark bottom edge, thick bottom
 *   border + hard drop shadow, white radial sheen; lifts 2 px on hover, sinks 2 px on press.
 * - Inactive: no frame, text white 56 %; lifts 2 px on hover, sinks 1 px on press.
 */
export function NavButton({
  icon,
  label,
  active,
}: {
  icon: ReactNode;
  /** Text under the icon; omitted for icon-only tiles (settings) or when labels are off. */
  label?: string;
  active: boolean;
}) {
  return (
    <span
      className={cn(
        "relative flex w-16 items-center justify-center overflow-hidden rounded-md border-2 border-b-4 text-white transition-[transform,box-shadow,filter,background-color] duration-(--nyr-dur-tile) ease-nyr text-shadow-hard-sm group-hover:brightness-110 group-active:brightness-90 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-white/40",
        label === undefined ? "h-16" : "py-2",
        active
          ? "border-primary/55 border-t-primary-light border-b-primary-dark bg-primary/25 shadow-[var(--nyr-shadow-tile),var(--nyr-inner-3d)] group-hover:-translate-y-0.5 group-hover:shadow-[var(--nyr-shadow-tile-hover),var(--nyr-inner-3d)] group-active:translate-y-0.5 group-active:shadow-[var(--nyr-shadow-tile-press),var(--nyr-inner-3d)]"
          : "border-transparent text-white/55 group-hover:-translate-y-0.5 group-active:translate-y-px",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-(image:--nyr-sheen) transition-opacity duration-(--nyr-dur-tile)",
          active ? "opacity-30" : "opacity-0",
        )}
      />
      <span className="relative flex flex-col items-center justify-center gap-1">
        <span className="flex size-8 items-center justify-center">{icon}</span>
        {label !== undefined && (
          <span className="font-display text-[11px] leading-tight tracking-wider whitespace-nowrap uppercase [text-shadow:none]">
            {label}
          </span>
        )}
      </span>
    </span>
  );
}
