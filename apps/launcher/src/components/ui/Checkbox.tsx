import { Check } from "lucide-react";
import { Checkbox as RadixCheckbox } from "radix-ui";
import { useId, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Square pixel checkbox with label and optional explanation. */
export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  className,
}: CheckboxProps) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-3", disabled === true && "opacity-50", className)}>
      <RadixCheckbox.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => {
          onCheckedChange(value === true);
        }}
        className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-sm border border-border-strong bg-bg-0 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-primary data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft disabled:cursor-not-allowed"
      >
        <RadixCheckbox.Indicator>
          <Check size={16} strokeWidth={2.25} className="text-primary" />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label htmlFor={id} className="min-w-0 cursor-pointer select-none">
        <span className="text-label block text-text-1">{label}</span>
        {description !== undefined && (
          <span className="mt-1 block text-small text-text-2">{description}</span>
        )}
      </label>
    </div>
  );
}
