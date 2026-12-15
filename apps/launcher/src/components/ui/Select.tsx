import { Check, ChevronDown } from "lucide-react";
import { Select as RadixSelect } from "radix-ui";

import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface SelectProps {
  value: string | null;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/** Dropdown select in the pixel style (Radix Select: keyboard and screen reader support). */
export function Select({
  value,
  options,
  onChange,
  label,
  placeholder,
  disabled,
  className,
}: SelectProps) {
  return (
    <RadixSelect.Root value={value ?? undefined} onValueChange={onChange} disabled={disabled}>
      <RadixSelect.Trigger
        aria-label={label}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-sm border border-border-strong bg-bg-0 px-4 text-left text-body text-text-1 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-primary/70 data-[state=open]:border-primary disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon>
          <ChevronDown size={16} strokeWidth={1.75} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="z-(--nyr-z-tooltip) max-h-72 w-(--radix-select-trigger-width) overflow-hidden rounded-sm border border-border-strong bg-bg-2 shadow-2xl"
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="relative flex cursor-pointer items-center gap-2 rounded-sm py-2 pr-3 pl-8 text-body text-text-1 outline-none data-highlighted:bg-bg-3"
              >
                <RadixSelect.ItemIndicator className="absolute left-2">
                  <Check size={14} strokeWidth={2} className="text-primary" />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                {option.hint !== undefined && (
                  <span className="ml-auto text-small text-text-3">{option.hint}</span>
                )}
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
