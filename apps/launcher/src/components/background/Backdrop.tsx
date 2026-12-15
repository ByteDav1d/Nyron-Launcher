import { QUALITY } from "@/features/background/effects";
import { useAmbientMotion } from "@/features/background/useAmbientMotion";
import { useBackdrop } from "@/features/background/useBackdrop";

import { PixelParticles } from "./PixelParticles";
import { RetroGrid } from "./RetroGrid";

/**
 * Window-wide background behind sidebar, header and pages (design kit 6): flat base for
 * "plain", the own background image, a faint accent tint for "grid" and the particle canvas.
 * The retro grid itself only lives on the play page (`PlayBackdrop`).
 */
export function Backdrop({ onPlayPage }: { onPlayPage: boolean }) {
  const state = useBackdrop(onPlayPage);
  const running = useAmbientMotion();
  if (state === null) return null;
  const { effect, showEffect } = state;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {effect === "plain" && <div className="absolute inset-0 bg-base" />}
      {state.imageUrl !== null && (
        <img
          src={state.imageUrl}
          alt=""
          draggable={false}
          className="animate-fade-in absolute inset-0 size-full object-cover"
          style={{
            opacity: state.imageOpacity,
            filter: state.imageBlur > 0 ? `blur(${String(state.imageBlur)}px)` : undefined,
            // Blur pulls transparent pixels in at the edges; a slight zoom hides them.
            transform: state.imageBlur > 0 ? "scale(1.06)" : undefined,
          }}
        />
      )}
      {showEffect && effect === "grid" && <div className="absolute inset-0 bg-primary/5" />}
      {showEffect && effect === "particles" && (
        <PixelParticles color={state.accent} quality={QUALITY[state.quality]} running={running} />
      )}
    </div>
  );
}

/** The retro grid of the play page, under the page content and the rail. */
export function PlayBackdrop() {
  const state = useBackdrop(true);
  if (state === null || !state.showEffect || state.effect !== "grid") return null;
  return <RetroGrid />;
}
