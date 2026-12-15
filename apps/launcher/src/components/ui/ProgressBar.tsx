import { cn } from "@/lib/cn";

export interface ProgressBarProps {
  /** 0…1, or `null` for indeterminate progress. */
  value: number | null;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const clamped = value === null ? null : Math.min(1, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped === null ? undefined : Math.round(clamped * 100)}
      className={cn("relative h-1.5 overflow-hidden rounded-sm bg-white/5", className)}
    >
      {clamped === null ? (
        <div className="absolute inset-y-0 w-2/5 bg-primary motion-safe:animate-[nyr-indeterminate_1.2s_var(--nyr-ease)_infinite]" />
      ) : (
        <div
          className="h-full bg-primary shadow-[0_0_8px_var(--nyr-primary-glow)] transition-[width] duration-(--nyr-dur-panel) ease-nyr"
          style={{ width: `${String(clamped * 100)}%` }}
        />
      )}
    </div>
  );
}
