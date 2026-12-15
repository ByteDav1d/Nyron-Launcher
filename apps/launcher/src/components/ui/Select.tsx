import { Icon } from "@/components/ui/Icon";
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
          "nyr-field h-[42px] w-full justify-between px-3.5 text-left font-minecraft text-sm data-[state=open]:border-primary-light disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon>
          <Icon icon="solar:alt-arrow-down-bold" width={16} height={16} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="nyr-glass z-(--nyr-z-tooltip) max-h-72 w-(--radix-select-trigger-width) overflow-hidden"
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="relative flex cursor-pointer items-center gap-2 rounded-sm py-2 pr-3 pl-8 font-minecraft text-sm text-white outline-none data-highlighted:bg-primary/25"
              >
                <RadixSelect.ItemIndicator className="absolute left-2">
                  <Icon
                    icon="solar:check-circle-bold"
                    width={14}
                    height={14}
                    className="text-primary"
                  />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                {option.hint !== undefined && (
                  <span className="ml-auto font-minecraft text-xs text-white/45">
                    {option.hint}
                  </span>
                )}
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
