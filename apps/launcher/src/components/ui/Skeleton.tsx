import { cn } from "@/lib/cn";

/**
 * Loading placeholder: accent-tinted block with a slow pulse (static when motion is off).
 * Shapes mirror the content they stand for, so nothing jumps when data arrives.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-skeleton rounded-sm border border-primary/15 bg-primary/12",
        className,
      )}
    />
  );
}
