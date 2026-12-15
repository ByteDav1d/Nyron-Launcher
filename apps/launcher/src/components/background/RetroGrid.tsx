/*
 * Perspective grid of the play page.
 * Adapted from the NoRisk Client launcher (src/components/effects/RetroGridEffect.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher). Runs only while the window
 * is focused, visible and animations are on.
 */
import type { CSSProperties } from "react";

import { useAmbientMotion } from "@/features/background/useAmbientMotion";
import { useThemeStore } from "@/features/theme/theme-store";

const KEYFRAMES = `
@keyframes moveGrid { 0% { background-position-y: 0; } 100% { background-position-y: -200px; } }
@keyframes moveGridReverse { 0% { background-position-y: -200px; } 100% { background-position-y: 0; } }
`;

export function RetroGrid() {
  const accent = useThemeStore((state) => state.accentColor.value);
  const animate = useAmbientMotion();
  const line = `${accent}80`;

  const base: CSSProperties = {
    width: "150%",
    height: "60%",
    backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
    backgroundSize: "40px 20px",
    position: "absolute",
    left: "-25%",
    pointerEvents: "none",
  };

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        perspective: "150px",
        zIndex: 0,
      }}
    >
      <style>{KEYFRAMES}</style>
      <div
        style={{
          ...base,
          transform: "rotateX(-140deg)",
          top: "-10%",
          animation: animate ? "moveGridReverse 10s linear infinite" : "none",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 60%)",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 60%)",
        }}
      />
      <div
        style={{
          ...base,
          transform: "rotateX(140deg)",
          bottom: "-10%",
          animation: animate ? "moveGrid 10s linear infinite" : "none",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 60%)",
          maskImage: "linear-gradient(to top, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 60%)",
        }}
      />
    </div>
  );
}
