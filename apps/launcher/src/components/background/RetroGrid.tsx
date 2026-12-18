/*
 * Moving perspective grid behind the play page: one plane tilted over the top, one over the
 * bottom, both fading towards the middle. The grid only moves while the window is focused and
 * visible and animations are on.
 */
import type { CSSProperties } from "react";

import { useAmbientMotion } from "@/features/background/useAmbientMotion";

/** One grid cell is 40 × 20 px; the drift moves the lines by ten rows per cycle. */
const DRIFT =
  "@keyframes nyron-grid-drift { from { background-position-y: 0; } to { background-position-y: -200px; } }";

const LINE = "var(--accent-a80) 1px, transparent 1px";

const PLANE: CSSProperties = {
  position: "absolute",
  left: "-25%",
  width: "150%",
  height: "60%",
  pointerEvents: "none",
  backgroundImage: `linear-gradient(to right, ${LINE}), linear-gradient(to bottom, ${LINE})`,
  backgroundSize: "40px 20px",
};

/** The upper plane runs the drift backwards, so both planes flow towards the viewer. */
const PLANES = [
  { tilt: -140, edge: { top: "-10%" }, fade: "to bottom", direction: "reverse" },
  { tilt: 140, edge: { bottom: "-10%" }, fade: "to top", direction: "normal" },
] as const;

const STAGE: CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  pointerEvents: "none",
  perspective: "150px",
  zIndex: 0,
};

export function RetroGrid() {
  const moving = useAmbientMotion();
  return (
    <div aria-hidden="true" style={STAGE}>
      <style>{DRIFT}</style>
      {PLANES.map(({ tilt, edge, fade, direction }) => {
        const mask = `linear-gradient(${fade}, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 60%)`;
        return (
          <div
            key={tilt}
            style={{
              ...PLANE,
              ...edge,
              transform: `rotateX(${String(tilt)}deg)`,
              animation: moving ? `nyron-grid-drift 10s linear infinite ${direction}` : "none",
              WebkitMaskImage: mask,
              maskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
