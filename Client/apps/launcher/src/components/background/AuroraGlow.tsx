/**
 * Three huge, soft accent lights that drift very slowly behind everything (a polar-light
 * haze). Pure CSS: each light is one composited layer moved by `transform`, so the animation
 * costs the GPU almost nothing and no frame is painted by script. Colours come from the accent
 * tokens, so it follows the user's accent. See `.nyr-aurora` in `styles/globals.css`.
 */
export function AuroraGlow({ running }: { running: boolean }) {
  return (
    <div aria-hidden="true" className="nyr-aurora" data-running={running}>
      <div className="nyr-aurora-light motion-ambient" data-light="1" />
      <div className="nyr-aurora-light motion-ambient" data-light="2" />
      <div className="nyr-aurora-light motion-ambient" data-light="3" />
    </div>
  );
}
