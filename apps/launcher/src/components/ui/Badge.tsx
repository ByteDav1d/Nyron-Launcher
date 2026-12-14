import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-border-strong bg-bg-3 text-text-2",
  primary: "border-primary/70 bg-primary-soft text-text-1",
  success: "border-success/60 bg-success/10 text-success",
  warning: "border-warning/60 bg-warning/10 text-warning",
  danger: "border-danger/60 bg-danger/10 text-danger",
};

/** Small uppercase status/category marker (INSTALLIERT, UPDATE, loader names …). */
export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-label inline-flex h-5 items-center gap-1 rounded-sm border px-1.5 whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
