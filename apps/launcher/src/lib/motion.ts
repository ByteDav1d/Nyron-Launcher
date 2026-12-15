/**
 * Entrance animations with the Web Animations API. Timings and easings match the reference
 * launcher's GSAP calls (`power2.out`, `power3.out`); the element's own style stays the final
 * state, so an animation that does not run never hides anything.
 */
export const EASE_POWER2_OUT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
export const EASE_POWER3_OUT = "cubic-bezier(0.215, 0.61, 0.355, 1)";

export function motionEnabled(): boolean {
  return document.documentElement.dataset.motion !== "off";
}

export function playEntrance(
  element: Element | null | undefined,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
): void {
  if (!element || !motionEnabled() || typeof element.animate !== "function") return;
  element.animate(keyframes, { fill: "backwards", ...options });
}
