import { Icon } from "@/components/ui/Icon";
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
  size?: "xs" | "sm" | "md";
}

const PADDING = { xs: "px-3 py-1.5", sm: "px-3 py-2", md: "px-4 py-3" } as const;

/**
 * Search field in the reference input look (dark glass, hairline frame, pixel text): magnifier,
 * clear button, debounce and Ctrl+F focus.
 */
export function SearchInput({
  placeholder,
  onSearch,
  defaultValue = "",
  disabled = false,
  claimShortcut = false,
  className,
  debounceMs = 300,
  size = "sm",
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
        "flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-black/50 transition-colors hover:border-white/20",
        PADDING[size],
        disabled && "cursor-not-allowed opacity-50 hover:border-white/10",
        className,
      )}
    >
      <Icon
        icon="solar:magnifer-bold"
        width={16}
        height={16}
        className="shrink-0 text-white/50"
        aria-hidden="true"
      />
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
        className="selectable min-w-0 flex-1 bg-transparent font-minecraft text-sm text-white placeholder-white/50 outline-none disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden"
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
          className="flex shrink-0 items-center justify-center text-white/60 transition-colors duration-200 hover:text-white"
        >
          <Icon icon="solar:close-circle-bold" width={16} height={16} />
        </button>
      )}
    </div>
  );
}
