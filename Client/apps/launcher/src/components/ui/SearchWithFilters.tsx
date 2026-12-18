import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { Icon } from "./Icon";

export interface SortOption<T extends string> {
  value: T;
  label: string;
  icon: string;
}

export interface SearchWithFiltersProps<T extends string> {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  sortOptions?: readonly SortOption<T>[];
  sortValue?: T;
  onSortChange?: (value: T) => void;
  /** Extra control rendered in the filter slot, after a divider. */
  filterSlot?: ReactNode;
  /** Ctrl+F focuses the field (only one search per page may claim it). */
  claimShortcut?: boolean;
  compact?: boolean;
  className?: string;
}

/** Ctrl+F (without Alt) focuses and selects the field while `active`. */
function useFindShortcut(field: RefObject<HTMLInputElement | null>, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const listener = (event: KeyboardEvent) => {
      const isFind = event.ctrlKey && !event.altKey && event.key.toLowerCase() === "f";
      if (!isFind) return;
      event.preventDefault();
      field.current?.focus();
      field.current?.select();
    };
    window.addEventListener("keydown", listener);
    return () => {
      window.removeEventListener("keydown", listener);
    };
  }, [field, active]);
}

function Divider() {
  return <div className="mx-2 h-4 w-px bg-white/20" />;
}

interface SortPickerProps<T extends string> {
  options: readonly SortOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Icon-only trigger showing the current order; the menu ticks the active entry. */
function SortPicker<T extends string>({ options, value, onChange }: SortPickerProps<T>) {
  const current = options.find((option) => option.value === value) ?? options[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title={current?.label}
          aria-label={current?.label}
          className="flex items-center gap-2 rounded-md bg-transparent px-2 py-1 font-minecraft text-sm text-white transition-all duration-200 outline-none hover:bg-(--accent-a15) data-[state=open]:[box-shadow:0_0_0_1px_var(--accent-a40)]"
        >
          {current !== undefined && <Icon icon={current.icon} className="h-4 w-4 text-white/70" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <DropdownMenuItem
              key={option.value}
              selected={active}
              icon={<Icon icon={option.icon} />}
              onSelect={() => {
                onChange(option.value);
              }}
            >
              <span className="flex-1">{option.label}</span>
              <span className="flex h-4 w-4 items-center justify-center">
                {active && (
                  <Icon
                    icon="solar:check-circle-bold"
                    className="h-4 w-4"
                    style={{ color: "var(--accent)" }}
                  />
                )}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Search field with optional sort menu and filter control; Escape clears the text. */
export function SearchWithFilters<T extends string>({
  placeholder,
  value,
  onChange,
  sortOptions,
  sortValue,
  onSortChange,
  filterSlot,
  claimShortcut = false,
  compact = false,
  className,
}: SearchWithFiltersProps<T>) {
  const { t } = useTranslation();
  const field = useRef<HTMLInputElement>(null);
  useFindShortcut(field, claimShortcut);

  const sorting = sortOptions !== undefined && sortOptions.length > 0 && sortValue !== undefined;
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 transition-colors hover:border-white/20",
          compact ? "w-full px-3 py-2" : "max-w-md min-w-0 flex-1 px-4 py-3",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Icon icon="solar:magnifer-bold" className="h-4 w-4 shrink-0 text-white/50" />
          <input
            ref={field}
            type="text"
            value={value}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || value === "") return;
              event.stopPropagation();
              onChange("");
            }}
            className="min-w-0 flex-1 bg-transparent font-minecraft text-sm text-white placeholder-white/50 outline-none"
          />
          {value !== "" && (
            <button
              type="button"
              aria-label={t("actions.clearSearch")}
              onClick={() => {
                onChange("");
                field.current?.focus();
              }}
              className="shrink-0 text-white/60 transition-colors duration-200 hover:text-white"
            >
              <Icon icon="solar:close-circle-bold" className="h-4 w-4" />
            </button>
          )}
        </div>
        {sorting && (
          <>
            <Divider />
            <SortPicker
              options={sortOptions}
              value={sortValue}
              onChange={(next) => {
                onSortChange?.(next);
              }}
            />
          </>
        )}
        {filterSlot !== undefined && (
          <>
            <Divider />
            <div className="relative">{filterSlot}</div>
          </>
        )}
      </div>
    </div>
  );
}
