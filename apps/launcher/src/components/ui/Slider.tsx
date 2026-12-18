import { Slider as RadixSlider } from "radix-ui";
import { useState } from "react";

import { cn } from "@/lib/cn";

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /** Fires once when the user lets go (pointer up / key release): persist here, preview in onChange. */
  onCommit?: (value: number) => void;
  label: string;
  /** Optional marker (e.g. the recommended value) drawn on the track. */
  marker?: number;
  disabled?: boolean;
  className?: string;
}

/** Position of `value` on a `min`–`max` track in percent. */
function share(value: number, min: number, max: number): number {
  return ((value - min) / Math.max(1, max - min)) * 100;
}

/**
 * Accent slider with a square knob. The track lights up while hovered or dragged; "lit" is
 * the root's hover or its `data-dragging` attribute.
 */
export function Slider({
  value,
  min,
  max,
  step,
  onChange,
  onCommit,
  label,
  marker,
  disabled,
  className,
}: SliderProps) {
  const [dragging, setDragging] = useState(false);
  const showMarker = marker !== undefined && marker >= min && marker <= max;
  return (
    <RadixSlider.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-label={label}
      data-dragging={dragging ? "" : undefined}
      onValueChange={([next]) => {
        setDragging(true);
        if (next !== undefined) onChange(next);
      }}
      onValueCommit={([next]) => {
        setDragging(false);
        if (next !== undefined) onCommit?.(next);
      }}
      className={cn(
        "group/slider relative flex w-full cursor-pointer touch-none items-center py-4 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
    >
      <RadixSlider.Track
        style={{ backgroundColor: "var(--accent-a15)", borderColor: "var(--accent-a40)" }}
        className="relative h-3 grow overflow-hidden rounded-md border transition-colors duration-200"
      >
        <RadixSlider.Range className="absolute h-full rounded-md bg-(--accent-a50) group-hover/slider:bg-(--accent-a60) group-data-dragging/slider:bg-(--accent-a60)" />
      </RadixSlider.Track>
      {showMarker && (
        <span
          aria-hidden
          style={{ left: `${String(share(marker, min, max))}%` }}
          className="pointer-events-none absolute top-1/2 h-5 w-px -translate-y-1/2 bg-yellow-400/80"
        />
      )}
      <RadixSlider.Thumb
        className={cn(
          "relative block h-6 w-6 cursor-grab rounded-md border-2 border-(--accent) bg-(--accent-a80) outline-none transition-[background-color,transform] duration-200 group-hover/slider:bg-(--accent-a90) group-data-dragging/slider:bg-(--accent-a90) focus-visible:ring-1 focus-visible:ring-white/30",
          dragging && "scale-110 cursor-grabbing",
        )}
      >
        <span className="absolute inset-0 rounded-md bg-gradient-to-b from-white/20 to-transparent opacity-50 transition-opacity duration-200 group-hover/slider:opacity-100 group-data-dragging/slider:opacity-100" />
        <span className="absolute inset-0 flex items-center justify-center opacity-70">
          <span className="h-[2px] w-2/3 bg-white/50" />
        </span>
      </RadixSlider.Thumb>
    </RadixSlider.Root>
  );
}
