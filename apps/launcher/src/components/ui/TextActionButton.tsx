import { cn } from "@/lib/cn";

import { Spinner } from "./Spinner";

export interface TextActionButtonProps {
  label: string;
  /** Small text after the separator, e.g. the profile or server the action applies to. */
  detail?: string;
  /** Accessible name when the visible label is shortened. */
  ariaLabel?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** Determinate progress 0…1 drawn as a thin line under the label. */
  progress?: number;
  className?: string;
}

/**
 * Box-less hero action: wide-tracked display text over the page background, a separator and a
 * detail line. Hover lights the text in the brand colour and grows an underline.
 */
export function TextActionButton({
  label,
  detail,
  ariaLabel,
  onClick,
  disabled = false,
  loading = false,
  progress,
  className,
}: TextActionButtonProps) {
  const inactive = disabled || loading;
  const percent =
    progress === undefined ? null : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={inactive}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={cn(
        "group flex items-center gap-5 rounded-sm px-2 py-1 text-text-1 disabled:cursor-not-allowed",
        disabled && !loading && "opacity-55",
        className,
      )}
    >
      <span className="relative flex items-center gap-3 pb-1.5">
        {loading && <Spinner size={22} />}
        <span className="font-display text-[34px] leading-none tracking-[0.18em] uppercase [font-variant-ligatures:none] transition-[color,text-shadow] duration-(--nyr-dur-hover) ease-nyr group-enabled:group-hover:text-primary-hover group-enabled:group-hover:[text-shadow:0_0_18px_var(--nyr-primary-glow)] group-enabled:group-active:text-primary-active">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 left-0 h-0.5 bg-primary transition-[width] duration-(--nyr-dur-panel) ease-nyr",
            percent === null && "w-0 group-enabled:group-hover:w-full",
          )}
          style={percent === null ? undefined : { width: `${String(percent)}%` }}
        />
      </span>
      {detail !== undefined && (
        <>
          <span aria-hidden="true" className="h-8 w-px bg-text-1/40" />
          <span className="flex items-center gap-2 text-small tracking-wider text-text-2 uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {detail}
          </span>
        </>
      )}
    </button>
  );
}
