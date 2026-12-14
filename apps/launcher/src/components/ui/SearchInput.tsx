import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

export interface SearchInputProps {
  placeholder: string;
  /** Called 300 ms after the last keystroke (and immediately when cleared). */
  onSearch?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
  /** Focus with Ctrl+F while mounted. Only one input per page should claim it. */
  claimShortcut?: boolean;
  className?: string;
  debounceMs?: number;
}

/** Search field with magnifier, clear button, debounce and Ctrl+F focus. */
export function SearchInput({
  placeholder,
  onSearch,
  defaultValue = "",
  disabled = false,
  claimShortcut = false,
  className,
  debounceMs = 300,
}: SearchInputProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    if (value === defaultValue) return;
    const timer = window.setTimeout(() => onSearchRef.current?.(value), debounceMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [value, debounceMs, defaultValue]);

  useEffect(() => {
    if (!claimShortcut || disabled) return;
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
  }, [claimShortcut, disabled]);

  return (
    <div
      className={cn(
        "flex h-11 min-w-0 items-center gap-2 rounded-sm border border-border bg-bg-0/70 px-3 transition-colors duration-(--nyr-dur-hover) ease-nyr focus-within:border-primary",
        disabled && "opacity-45",
        className,
      )}
    >
      <Search size={18} strokeWidth={1.75} className="shrink-0 text-text-3" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => {
          setValue(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value !== "") {
            event.stopPropagation();
            setValue("");
            onSearchRef.current?.("");
          }
        }}
        className="selectable h-full min-w-0 flex-1 bg-transparent font-display text-[15px] text-text-1 outline-none placeholder:text-text-3 disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden"
      />
      {value !== "" && !disabled && (
        <button
          type="button"
          aria-label={t("actions.clearSearch")}
          onClick={() => {
            setValue("");
            onSearchRef.current?.("");
            inputRef.current?.focus();
          }}
          className="flex size-6 items-center justify-center rounded-sm text-text-3 hover:bg-bg-3 hover:text-text-1"
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
