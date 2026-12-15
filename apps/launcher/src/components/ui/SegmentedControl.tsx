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
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Single-choice switch (e.g. Modrinth | CurseForge, Classic | Slim). Never allows "nothing". */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  label,
  disabled = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={label}
      disabled={disabled}
      onValueChange={(next) => {
        const match = options.find((option) => option.value === next);
        if (match) onChange(match.value);
      }}
      className={cn(
        "inline-flex gap-1 rounded-md border border-hairline bg-black/40 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const item = (
          <ToggleGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="text-button flex h-8 items-center gap-2 rounded-sm px-3 text-white/45 transition-[background-color,color,box-shadow] duration-(--nyr-dur-hover) ease-nyr enabled:hover:bg-white/5 enabled:hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-45 data-[state=on]:bg-primary/30 data-[state=on]:text-white data-[state=on]:shadow-[inset_0_-2px_0_var(--nyr-primary)] data-[state=on]:text-shadow-hard-sm"
          >
            {option.icon}
            {option.label}
          </ToggleGroup.Item>
        );
        return option.tooltip ? (
          <Tooltip key={option.value} content={option.tooltip}>
            <span className="inline-flex">{item}</span>
          </Tooltip>
        ) : (
          item
        );
      })}
    </ToggleGroup.Root>
  );
}
