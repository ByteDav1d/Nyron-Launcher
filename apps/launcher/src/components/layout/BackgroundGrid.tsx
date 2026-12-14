import { usePageVisible } from "@/features/ui/usePageVisible";
import { useUiStore } from "@/features/ui/ui-store";

/**
 * Perspective grid behind the play page (PROJECT_BRIEF 8.5). Pure CSS: a tilted plane whose
 * background scrolls towards the viewer. Pauses while the window is hidden and unless motion
 * is "full"; `data-motion="off"` additionally disables all animations globally.
 */
export function BackgroundGrid() {
  const visible = usePageVisible();
  const motion = useUiStore((state) => state.motion);
  const running = visible && motion === "full";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-bg-0"
    >
      {/* Soft glow above the horizon */}
      <div className="absolute inset-x-0 top-[20%] h-[30%] bg-[radial-gradient(ellipse_at_50%_100%,var(--nyr-primary-soft),transparent_70%)]" />
      <div className="absolute inset-x-0 top-[45%] bottom-0 perspective-[360px] perspective-origin-[50%_0%]">
        <div
          data-testid="background-grid-plane"
          data-running={running}
          className="nyr-grid-plane absolute top-0 left-[-50%] h-[300%] w-[200%] origin-top"
          style={{ animationPlayState: running ? "running" : "paused" }}
        />
      </div>
      {/* Horizon line, fade into the sky and vignette */}
      <div className="absolute inset-x-0 top-[45%] h-px bg-primary/40 shadow-[0_0_24px_var(--nyr-primary-glow)]" />
      <div className="absolute inset-x-0 top-[45%] h-[18%] bg-linear-to-b from-bg-0 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,transparent_45%,var(--nyr-bg-0)_100%)]" />
    </div>
  );
}
