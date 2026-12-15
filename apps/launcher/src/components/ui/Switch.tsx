import { Switch as RadixSwitch } from "radix-ui";

import { cn } from "@/lib/cn";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Accessible name (the switch has no visible label of its own). */
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Square on/off switch; the knob moves and the track takes the accent colour when on. */
export function Switch({ checked, onCheckedChange, label, disabled, className }: SwitchProps) {
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-sm border border-border-strong bg-bg-0 transition-colors duration-(--nyr-dur-hover) ease-nyr data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <RadixSwitch.Thumb className="block size-4 translate-x-[3px] rounded-[1px] bg-text-3 transition-transform duration-(--nyr-dur-hover) ease-nyr data-[state=checked]:translate-x-[22px] data-[state=checked]:bg-primary" />
    </RadixSwitch.Root>
  );
}
