import { ToggleGroup } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Tooltip } from "./Tooltip";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Shown on hover (e.g. why an option is disabled). */
  tooltip?: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name of the group. */
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Dim when idle, brighter on hover, filled when chosen. */
const SEGMENT =
  "flex items-center gap-2 truncate rounded-md px-3 py-2 font-minecraft text-sm text-white/45 transition-colors enabled:hover:bg-white/5 enabled:hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-45 data-[state=on]:cursor-default data-[state=on]:bg-white/10 data-[state=on]:text-white";

function Segment<T extends string>({ option }: { option: SegmentOption<T> }) {
  const segment = (
    <ToggleGroup.Item value={option.value} disabled={option.disabled} className={SEGMENT}>
      {option.icon}
      {option.label}
    </ToggleGroup.Item>
  );
  if (option.tooltip === undefined || option.tooltip === "") return segment;
  return (
    <Tooltip content={option.tooltip}>
      <span className="inline-flex">{segment}</span>
    </Tooltip>
  );
}

/** One choice out of a few, shown side by side in a dark tray. */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  disabled = false,
  className,
}: SegmentedControlProps<T>) {
  const choose = (next: string) => {
    const picked = options.find((option) => option.value === next);
    if (picked !== undefined) onChange(picked.value);
  };
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={label}
      disabled={disabled}
      onValueChange={choose}
      className={cn(
        "inline-flex gap-1 rounded-lg border border-white/10 bg-black/40 p-1 data-disabled:opacity-50",
        className,
      )}
    >
      {options.map((option) => (
        <Segment key={option.value} option={option} />
      ))}
    </ToggleGroup.Root>
  );
}
