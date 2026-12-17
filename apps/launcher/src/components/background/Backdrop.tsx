import { QUALITY } from "@/features/background/effects";
import { useAmbientMotion } from "@/features/background/useAmbientMotion";
import { useBackdrop } from "@/features/background/useBackdrop";

import { AuroraGlow } from "./AuroraGlow";
import { PixelParticles } from "./PixelParticles";
import { RetroGrid } from "./RetroGrid";
import { StageGlow } from "./StageGlow";
import { StarField } from "./StarField";

/**
 * Window-wide background behind sidebar, header and pages (design kit 6): flat base for
 * "plain", the own background image, and for "grid" and "particles" a night sky (drifting accent
 * lights and twinkling pixel stars with the odd shooting star); "particles" adds rising pixels.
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
      {showEffect && (effect === "grid" || effect === "particles") && (
        <>
          <div className="absolute inset-0 bg-primary/5" />
          <AuroraGlow running={running} />
          <StarField color={state.accent} quality={state.quality} running={running} />
        </>
      )}
      {showEffect && effect === "particles" && (
        <PixelParticles color={state.accent} quality={QUALITY[state.quality]} running={running} />
      )}
    </div>
  );
}

/**
 * Light under the player model; the parent must be the model's footprint. Shown with the same
 * effects as the night sky.
 */
export function PlayStageGlow() {
  const state = useBackdrop(true);
  const running = useAmbientMotion();
  if (state === null || !state.showEffect) return null;
  if (state.effect !== "grid" && state.effect !== "particles") return null;
  return <StageGlow running={running} />;
}

/** The retro grid of the play page, under the page content and the rail. */
export function PlayBackdrop() {
  const state = useBackdrop(true);
  if (state === null || !state.showEffect || state.effect !== "grid") return null;
  return <RetroGrid />;
}
