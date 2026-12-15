/*
 * Search field with the sort/filter controls built into the same bar.
 * Adapted from the NoRisk Client launcher (src/components/ui/SearchWithFilters.tsx and
 * CustomDropdown.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useThemeStore } from "@/features/theme/theme-store";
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

function SortDropdown<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly SortOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const accent = useThemeStore((state) => state.accentColor.value);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const selected = options.find((option) => option.value === value) ?? options[0];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title={selected?.label}
          aria-label={selected?.label}
          onMouseEnter={() => {
            setHovered(true);
          }}
          onMouseLeave={() => {
            setHovered(false);
          }}
          className="flex items-center gap-2 rounded-md bg-transparent px-2 py-1 font-minecraft text-sm text-white transition-all duration-200 outline-none"
          style={{
            boxShadow: open ? `0 0 0 1px ${accent}40` : "none",
            backgroundColor: hovered ? `${accent}15` : "transparent",
          }}
        >
          {selected !== undefined && (
            <Icon icon={selected.icon} className="h-4 w-4 text-white/70" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            selected={option.value === value}
            icon={<Icon icon={option.icon} />}
            onSelect={() => {
              onChange(option.value);
            }}
          >
            <span className="flex-1">{option.label}</span>
            <span className="flex h-4 w-4 items-center justify-center">
              {option.value === value && (
                <Icon
                  icon="solar:check-circle-bold"
                  className="h-4 w-4"
                  style={{ color: accent }}
                />
              )}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!claimShortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && !event.altKey && event.key.toLowerCase() === "f") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [claimShortcut]);

  const showSort = sortOptions !== undefined && sortOptions.length > 0 && sortValue !== undefined;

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
            ref={inputRef}
            type="text"
            value={value}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && value !== "") {
                event.stopPropagation();
                onChange("");
              }
            }}
            className="min-w-0 flex-1 bg-transparent font-minecraft text-sm text-white placeholder-white/50 outline-none"
          />
          {value !== "" && (
            <button
              type="button"
              aria-label={t("actions.clearSearch")}
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              className="shrink-0 text-white/60 transition-colors duration-200 hover:text-white"
            >
              <Icon icon="solar:close-circle-bold" className="h-4 w-4" />
            </button>
          )}
        </div>
        {showSort && (
          <>
            <div className="mx-2 h-4 w-px bg-white/20" />
            <SortDropdown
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
            <div className="mx-2 h-4 w-px bg-white/20" />
            <div className="relative">{filterSlot}</div>
          </>
        )}
      </div>
    </div>
  );
}
