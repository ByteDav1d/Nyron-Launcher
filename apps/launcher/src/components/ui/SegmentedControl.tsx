/*
 * Single-choice switch.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/SegmentedControl.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher); behaviour from Radix.
 */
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
        "inline-flex gap-1 rounded-lg border border-white/10 bg-black/40 p-1 data-disabled:opacity-50",
        className,
      )}
    >
      {options.map((option) => {
        const item = (
          <ToggleGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="flex items-center gap-2 truncate rounded-md px-3 py-2 font-minecraft text-sm text-white/45 transition-colors enabled:hover:bg-white/5 enabled:hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-45 data-[state=on]:cursor-default data-[state=on]:bg-white/10 data-[state=on]:text-white"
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
