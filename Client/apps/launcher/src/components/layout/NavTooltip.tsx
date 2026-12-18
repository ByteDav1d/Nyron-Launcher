import { type ReactNode, useEffect, useRef } from "react";

import { EASE_POWER2_OUT, playEntrance } from "@/lib/motion";

/** Raised accent label; it slides in from the left whenever its text changes. */
const PLATE = {
  backgroundColor: "var(--accent-a30)",
  borderColor: "var(--accent-a80)",
  borderBottomColor: "var(--accent)",
  boxShadow:
    "0 4px 0 rgba(0,0,0,0.2), 0 6px 10px rgba(0,0,0,0.25), inset 0 1px 0 var(--accent-hover-a40), inset 0 0 0 1px var(--accent-a20)",
} as const;

const SLIDE_IN: Keyframe[] = [
  { opacity: 0, transform: "translateX(-10px)" },
  { opacity: 1, transform: "translateX(0)" },
];

/** Name of a sidebar entry, shown next to it on hover. */
export function NavTooltip({ children }: { children: ReactNode }) {
  const plate = useRef<HTMLDivElement>(null);
  useEffect(() => {
    playEntrance(plate.current, SLIDE_IN, { duration: 300, easing: EASE_POWER2_OUT });
  }, [children]);

  return (
    <div
      ref={plate}
      style={PLATE}
      className="glass-panel relative overflow-hidden rounded-md border-2 px-4 py-2 font-smallcaps text-base whitespace-nowrap text-white backdrop-blur-md text-shadow-sm"
    >
      <span className="absolute inset-0 bg-gradient-radial from-white/20 via-transparent to-transparent opacity-20" />
      <span className="relative z-10">{children}</span>
    </div>
  );
}
