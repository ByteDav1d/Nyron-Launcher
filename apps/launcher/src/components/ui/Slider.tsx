/*
 * Range slider.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/RangeSlider.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher); behaviour from Radix Slider.
 */
import { Slider as RadixSlider } from "radix-ui";
import { useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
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
  const accent = useThemeStore((state) => state.accentColor.value);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const lit = hovered || dragging;
  const percent = (v: number) => ((v - min) / Math.max(1, max - min)) * 100;
  return (
    <RadixSlider.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={([next]) => {
        setDragging(true);
        if (next !== undefined) onChange(next);
      }}
      onValueCommit={([next]) => {
        setDragging(false);
        if (next !== undefined) onCommit?.(next);
      }}
      onPointerEnter={() => {
        setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
      }}
      aria-label={label}
      className={cn(
        "relative flex w-full cursor-pointer touch-none items-center py-4 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
    >
      <RadixSlider.Track
        className="relative h-3 grow overflow-hidden rounded-md border transition-colors duration-200"
        style={{ backgroundColor: `${accent}15`, borderColor: `${accent}40` }}
      >
        <RadixSlider.Range
          className="absolute h-full rounded-md"
          style={{ backgroundColor: `${accent}${lit ? "60" : "50"}` }}
        />
      </RadixSlider.Track>
      {marker !== undefined && marker >= min && marker <= max && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 h-5 w-px -translate-y-1/2 bg-yellow-400/80"
          style={{ left: `${String(percent(marker))}%` }}
        />
      )}
      <RadixSlider.Thumb
        className={cn(
          "relative block h-6 w-6 cursor-grab rounded-md border-2 outline-none transition-[background-color,transform] duration-200 focus-visible:ring-1 focus-visible:ring-white/30",
          dragging && "scale-110 cursor-grabbing",
        )}
        style={{ backgroundColor: `${accent}${lit ? "90" : "80"}`, borderColor: accent }}
      >
        <span
          className="absolute inset-0 rounded-md bg-gradient-to-b from-white/20 to-transparent transition-opacity duration-200"
          style={{ opacity: lit ? 1 : 0.5 }}
        />
        <span className="absolute inset-0 flex items-center justify-center opacity-70">
          <span className="h-[2px] w-2/3 bg-white/50" />
        </span>
      </RadixSlider.Thumb>
    </RadixSlider.Root>
  );
}
