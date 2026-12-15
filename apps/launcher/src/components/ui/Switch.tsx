/*
 * Toggle switch.
 * Visuals adapted from the NoRisk Client launcher (src/components/ui/ToggleSwitch.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher); GSAP tweens replaced by CSS
 * transitions with the same timing. Behaviour from Radix Switch.
 */
import { Switch as RadixSwitch } from "radix-ui";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Accessible name (the switch has no visible label of its own). */
  label: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE = {
  sm: { track: "h-4 w-8", knob: "h-3 w-3", shift: 16 },
  md: { track: "h-5 w-10", knob: "h-4 w-4", shift: 20 },
  lg: { track: "h-7 w-14", knob: "h-5 w-5", shift: 28 },
} as const;

export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  size = "md",
  className,
}: SwitchProps) {
  const accent = useThemeStore((state) => state.accentColor);
  const config = SIZE[size];
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "group relative shrink-0 cursor-pointer rounded-full border-2 border-b-[3px] border-solid transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50",
        config.track,
        className,
      )}
      style={{
        backgroundColor: checked ? `${accent.value}80` : `${accent.value}30`,
        borderColor: checked ? `${accent.value}CC` : `${accent.value}50`,
        borderBottomColor: checked ? accent.dark : `${accent.value}70`,
        boxShadow: `inset 0 1px 0 ${accent.value}20`,
      }}
    >
      <RadixSwitch.Thumb
        className={cn(
          "absolute top-1/2 left-0.5 block rounded-full transition-[transform,background-color,box-shadow] duration-300 ease-in-out group-enabled:group-hover:scale-[1.15] group-enabled:group-active:scale-[0.85]",
          config.knob,
        )}
        style={{
          translate: `${String(checked ? config.shift : 0)}px -50%`,
          backgroundColor: checked ? "#ffffff" : "#f0f0f0",
          boxShadow: checked
            ? `0 1px 3px rgba(0,0,0,0.3), 0 0 0 2px ${accent.value}40`
            : "0 1px 3px rgba(0,0,0,0.3)",
        }}
      />
    </RadixSwitch.Root>
  );
}
