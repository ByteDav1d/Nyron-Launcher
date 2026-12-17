/**
 * A soft pool of light under the player model and two slow rings spreading from it, so the
 * figure stands somewhere instead of floating. Sits at the bottom edge of its (relatively
 * positioned) parent, which must be the model's footprint. Pure CSS, see `.nyr-stage-glow`.
 */
export function StageGlow({ running }: { running: boolean }) {
  return (
    <div aria-hidden="true" className="nyr-stage-glow" data-running={running}>
      <div className="nyr-stage-pool motion-ambient" />
      <div className="nyr-stage-ring motion-ambient" />
      <div className="nyr-stage-ring motion-ambient" style={{ animationDelay: "-3.5s" }} />
    </div>
  );
}
