/** Colour family of a control (see styles/components.css). */
export type Tone = "accent" | "neutral" | "warning" | "danger" | "success";

/** Shape of a control: thin frame, flat fill, raised 3D or frameless. */
export type Variant = "default" | "flat" | "3d" | "ghost";

/** Control heights of the design kit: 36 / 42 / 50 / 58 / 66 px. */
export type ControlSize = "xs" | "sm" | "md" | "lg" | "xl";

/** `data-tone` value; the accent is the default and needs no attribute. */
export function toneAttr(tone: Tone): string | undefined {
  return tone === "accent" ? undefined : tone;
}
