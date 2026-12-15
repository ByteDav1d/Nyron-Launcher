import { Slider as RadixSlider } from "radix-ui";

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
  const percent = (v: number) => ((v - min) / Math.max(1, max - min)) * 100;
  return (
    <RadixSlider.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={([next]) => {
        if (next !== undefined) onChange(next);
      }}
      onValueCommit={([next]) => {
        if (next !== undefined) onCommit?.(next);
      }}
      aria-label={label}
      className={cn(
        "relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50",
        className,
      )}
    >
      <RadixSlider.Track className="relative h-2 grow overflow-hidden rounded-sm border border-border bg-bg-0">
        <RadixSlider.Range className="absolute h-full bg-primary/60" />
      </RadixSlider.Track>
      {marker !== undefined && marker >= min && marker <= max && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 h-6 w-px bg-warning"
          style={{ left: `${String(percent(marker))}%` }}
        />
      )}
      <RadixSlider.Thumb className="block size-5 rounded-sm border-2 border-primary bg-bg-2 shadow-(--nyr-glow) outline-none focus-visible:ring-2 focus-visible:ring-primary" />
    </RadixSlider.Root>
  );
}
