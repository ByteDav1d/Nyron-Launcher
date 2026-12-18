import { Icon } from "@/components/ui/Icon";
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
        className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-sm border border-b-2 border-primary/50 border-b-primary-dark bg-primary/20 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-primary-light data-[state=checked]:bg-primary/55 data-[state=checked]:border-b-primary-dark disabled:cursor-not-allowed"
      >
        <RadixCheckbox.Indicator>
          <Icon icon="solar:check-circle-bold" width={16} height={16} className="text-white" />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label htmlFor={id} className="min-w-0 cursor-pointer select-none">
        <span className="text-label block text-white">{label}</span>
        {description !== undefined && (
          <span className="mt-1 block font-minecraft text-xs text-white/60">{description}</span>
        )}
      </label>
    </div>
  );
}
