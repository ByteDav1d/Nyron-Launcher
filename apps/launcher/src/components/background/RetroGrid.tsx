import { useAmbientMotion } from "@/features/background/useAmbientMotion";

/**
 * Retro perspective grid of the play page (design kit 6): a floor and a mirrored ceiling that
 * scroll towards the horizon. Pure CSS; pauses on window blur, when hidden and unless motion is
 * "full" – the frame stays visible, only the movement stops. The perspective scales with the
 * height (see `.nyr-retro-grid-stage`), so the picture is the same at every window size.
 */
export function RetroGrid() {
  const running = useAmbientMotion();
  return (
    <div aria-hidden="true" className="nyr-retro-grid" data-running={running}>
      <div className="nyr-retro-grid-stage">
        <div className="nyr-retro-grid-plane" data-side="top" />
        <div className="nyr-retro-grid-plane" data-side="bottom" />
      </div>
    </div>
  );
}
