import { Switch as RadixSwitch } from "radix-ui";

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

/** Track and knob classes and how far the knob travels (px), per size. */
const DIMENSIONS = {
  sm: { track: "h-4 w-8", knob: "h-3 w-3", travel: 16 },
  md: { track: "h-5 w-10", knob: "h-4 w-4", travel: 20 },
  lg: { track: "h-7 w-14", knob: "h-5 w-5", travel: 28 },
} as const;

/** Track colours for on and off; the accent comes from the theme variables. */
const TRACK = {
  on: {
    backgroundColor: "var(--accent-a80)",
    borderColor: "var(--accent-acc)",
    borderBottomColor: "var(--accent-dark)",
  },
  off: {
    backgroundColor: "var(--accent-a30)",
    borderColor: "var(--accent-a50)",
    borderBottomColor: "var(--accent-a70)",
  },
} as const;

const KNOB_SHADOW = "0 1px 3px rgba(0,0,0,0.3)";

/** On/off toggle with a sliding knob. */
export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  size = "md",
  className,
}: SwitchProps) {
  const { track, knob, travel } = DIMENSIONS[size];
  const state = checked ? "on" : "off";
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      style={{ ...TRACK[state], boxShadow: "inset 0 1px 0 var(--accent-a20)" }}
      className={cn(
        "group relative shrink-0 cursor-pointer rounded-full border-2 border-b-[3px] border-solid transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50",
        track,
        className,
      )}
    >
      <RadixSwitch.Thumb
        style={{
          translate: `${String(checked ? travel : 0)}px -50%`,
          backgroundColor: checked ? "#ffffff" : "#f0f0f0",
          boxShadow: checked ? `${KNOB_SHADOW}, 0 0 0 2px var(--accent-a40)` : KNOB_SHADOW,
        }}
        className={cn(
          "absolute top-1/2 left-0.5 block rounded-full transition-[transform,background-color,box-shadow] duration-300 ease-in-out group-enabled:group-hover:scale-[1.15] group-enabled:group-active:scale-[0.85]",
          knob,
        )}
      />
    </RadixSwitch.Root>
  );
}
