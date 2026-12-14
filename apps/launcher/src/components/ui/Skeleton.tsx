import { cn } from "@/lib/cn";

/** Loading placeholder with a subtle shimmer (static when motion is off). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-sm bg-[linear-gradient(90deg,var(--nyr-bg-2)_25%,var(--nyr-bg-3)_50%,var(--nyr-bg-2)_75%)] bg-size-[200%_100%] motion-safe:animate-[nyr-shimmer_1.6s_linear_infinite]",
        className,
      )}
    />
  );
}
