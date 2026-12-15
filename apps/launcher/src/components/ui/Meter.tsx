import { cn } from "@/lib/cn";

export interface MeterProps {
  label: string;
  /** Text at the right of the label, e.g. "9,1 / 16 GB". */
  valueText: string;
  /** Fill 0…1. */
  value: number;
  /** Warn colour above this fill. */
  warnAbove?: number;
  className?: string;
}

/** Labelled usage bar (memory, disk). */
export function Meter({ label, valueText, value, warnAbove = 0.9, className }: MeterProps) {
  const fill = Math.min(1, Math.max(0, value));
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2 font-minecraft text-xs">
        <span className="text-white/70">{label}</span>
        <span className="font-minecraft text-white">{valueText}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fill * 100)}
        className="h-1.5 overflow-hidden rounded-full bg-white/5"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--nyr-dur-panel) ease-nyr",
            fill > warnAbove ? "bg-warning" : "bg-linear-to-r from-primary-active to-primary",
          )}
          style={{ width: `${String(Math.round(fill * 100))}%` }}
        />
      </div>
    </div>
  );
}
