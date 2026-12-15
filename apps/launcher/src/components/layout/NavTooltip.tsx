/*
 * Adapted from the NoRisk Client launcher (src/components/ui/nav/NavTooltip.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { type ReactNode, useEffect, useRef } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { EASE_POWER2_OUT, playEntrance } from "@/lib/motion";

export function NavTooltip({ children }: { children: ReactNode }) {
  const accent = useThemeStore((state) => state.accentColor);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    playEntrance(
      ref.current,
      [
        { opacity: 0, transform: "translateX(-10px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 300, easing: EASE_POWER2_OUT },
    );
  }, [children]);

  return (
    <div
      ref={ref}
      className="glass-panel relative overflow-hidden rounded-md border-2 px-4 py-2 font-smallcaps text-base whitespace-nowrap text-white backdrop-blur-md text-shadow-sm"
      style={{
        backgroundColor: `${accent.value}30`,
        borderColor: `${accent.value}80`,
        borderBottomColor: accent.value,
        boxShadow: `0 4px 0 rgba(0,0,0,0.2), 0 6px 10px rgba(0,0,0,0.25), inset 0 1px 0 ${accent.hoverValue}40, inset 0 0 0 1px ${accent.value}20`,
      }}
    >
      <span className="absolute inset-0 bg-gradient-radial from-white/20 via-transparent to-transparent opacity-20" />
      <span className="relative z-10">{children}</span>
    </div>
  );
}
