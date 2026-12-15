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

const TRACK = { sm: "h-5 w-9", md: "h-6 w-11", lg: "h-7 w-14" } as const;
const KNOB = {
  sm: "size-3.5 data-[state=checked]:translate-x-[18px]",
  md: "size-4.5 data-[state=checked]:translate-x-[22px]",
  lg: "size-5 data-[state=checked]:translate-x-[30px]",
} as const;

/**
 * Toggle of the design kit (DESIGN-SPEC 10): accent track (30 % off, 50 % on) with a 3 px
 * bottom edge, white knob with an accent ring that springs across.
 */
export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  size = "md",
  className,
}: SwitchProps) {
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "relative shrink-0 cursor-pointer rounded-full border-2 border-b-[3px] border-primary/30 border-b-primary/45 bg-primary/20 shadow-[inset_0_1px_0_var(--nyr-primary-a15)] transition-[background-color,border-color] duration-(--nyr-dur-panel) ease-nyr enabled:hover:border-primary/50 data-[state=checked]:border-primary/80 data-[state=checked]:border-b-primary-dark data-[state=checked]:bg-primary/50 disabled:cursor-not-allowed disabled:opacity-50",
        TRACK[size],
        className,
      )}
    >
      <RadixSwitch.Thumb
        className={cn(
          "absolute top-1/2 left-0.5 block -translate-y-1/2 rounded-full bg-white/90 shadow-[0_1px_3px_rgb(0_0_0/0.3)] transition-[translate,background-color,box-shadow] duration-(--nyr-dur-panel) ease-nyr-out-strong data-[state=checked]:bg-white data-[state=checked]:shadow-[0_1px_3px_rgb(0_0_0/0.3),0_0_0_2px_var(--nyr-primary-a25)]",
          KNOB[size],
        )}
      />
    </RadixSwitch.Root>
  );
}
