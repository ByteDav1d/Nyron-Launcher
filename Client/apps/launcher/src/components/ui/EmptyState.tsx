import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { EASE_POWER2_OUT, playEntrance } from "@/lib/motion";

import { Icon } from "./Icon";

export interface EmptyStateProps {
  /** An icon name ("solar:widget-bold") or a ready element. */
  icon?: string | ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Compact variant for side panels. */
  compact?: boolean;
  /** Fill the parent (default) or take only the space it needs. */
  fullHeight?: boolean;
  className?: string;
}

/** The block rises in while the icon pops with a small spring. */
const RISE: Keyframe[] = [
  { opacity: 0, transform: "translateY(20px) scale(0.95)" },
  { opacity: 1, transform: "none" },
];
const POP: Keyframe[] = [
  { transform: "scale(0.8)", opacity: 0, offset: 0 },
  { transform: "scale(1.08)", opacity: 1, offset: 0.35 },
  { transform: "scale(0.97)", offset: 0.6 },
  { transform: "scale(1.01)", offset: 0.8 },
  { transform: "scale(1)", offset: 1 },
];
/** Text and action fade in after this delay. */
const TEXT_DELAY_MS = 150;

const FADE = "opacity 0.5s ease-in-out";

/** Honest "nothing here yet" message with an accent icon and an optional action. */
export function EmptyState({
  icon = "solar:info-circle-bold",
  title,
  description,
  action,
  compact = false,
  fullHeight = true,
  className,
}: EmptyStateProps) {
  const block = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    playEntrance(block.current, RISE, { duration: 500, easing: EASE_POWER2_OUT });
    playEntrance(badge.current, POP, { duration: 600, delay: 200, easing: "ease-out" });
    const timer = window.setTimeout(() => {
      setShown(true);
    }, TEXT_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const glyphSize = compact ? "h-12 w-12" : "h-20 w-20";
  return (
    <div
      ref={block}
      className={cn(
        "flex flex-col items-center justify-center",
        compact ? "p-4" : "p-8",
        fullHeight && "h-full w-full",
        className,
      )}
    >
      <div
        style={{ opacity: shown ? 1 : 0, transition: FADE }}
        className="flex w-full flex-col items-center justify-center"
      >
        <div
          ref={badge}
          aria-hidden="true"
          style={{ color: "var(--accent)" }}
          className={cn(
            "mb-4 flex items-center justify-center",
            compact ? "h-12 w-20" : "h-20 w-28",
          )}
        >
          {typeof icon === "string" ? (
            <Icon icon={icon} className={glyphSize} />
          ) : (
            <span className={cn("flex [&>svg]:size-full", glyphSize)}>{icon}</span>
          )}
        </div>
        <p
          className={cn("mb-2 text-center text-white lowercase", compact ? "text-xl" : "text-2xl")}
        >
          {title}
        </p>
        {description !== undefined && (
          <p
            className={cn(
              "max-w-md text-center text-white/70 lowercase",
              compact ? "mb-4 text-base" : "mb-6 text-lg",
            )}
          >
            {description}
          </p>
        )}
        {action !== undefined && shown && (
          <div className="mt-2" style={{ transition: `${FADE} 0.1s` }}>
            {action}
          </div>
        )}
      </div>
    </div>
  );
}
