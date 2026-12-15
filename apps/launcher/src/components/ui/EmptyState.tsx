/*
 * Honest "nothing here (yet)" state.
 * Adapted from the NoRisk Client launcher (src/components/ui/EmptyState.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher); GSAP replaced by the Web Animations API.
 */
import { type ReactNode, useEffect, useRef, useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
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

/** Elastic overshoot like GSAP `elastic.out(1.2, 0.5)`, sampled as keyframes. */
const ELASTIC_SCALE: Keyframe[] = [
  { transform: "scale(0.8)", opacity: 0, offset: 0 },
  { transform: "scale(1.08)", opacity: 1, offset: 0.35 },
  { transform: "scale(0.97)", offset: 0.6 },
  { transform: "scale(1.01)", offset: 0.8 },
  { transform: "scale(1)", offset: 1 },
];

export function EmptyState({
  icon = "solar:info-circle-bold",
  title,
  description,
  action,
  compact = false,
  fullHeight = true,
  className,
}: EmptyStateProps) {
  const accent = useThemeStore((state) => state.accentColor.value);
  const containerRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const [contentVisible, setContentVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setContentVisible(true);
    }, 150);
    playEntrance(
      containerRef.current,
      [
        { opacity: 0, transform: "translateY(20px) scale(0.95)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, easing: EASE_POWER2_OUT },
    );
    playEntrance(iconRef.current, ELASTIC_SCALE, { duration: 600, delay: 200, easing: "ease-out" });
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col items-center justify-center",
        compact ? "p-4" : "p-8",
        fullHeight && "h-full w-full",
        className,
      )}
    >
      <div
        className="flex w-full flex-col items-center justify-center"
        style={{ opacity: contentVisible ? 1 : 0, transition: "opacity 0.5s ease-in-out" }}
      >
        <div
          ref={iconRef}
          aria-hidden="true"
          className={cn(
            "mb-4 flex items-center justify-center",
            compact ? "h-12 w-20" : "h-20 w-28",
          )}
          style={{ color: accent }}
        >
          {typeof icon === "string" ? (
            <Icon icon={icon} className={compact ? "h-12 w-12" : "h-20 w-20"} />
          ) : (
            <span className={cn("flex [&>svg]:size-full", compact ? "h-12 w-12" : "h-20 w-20")}>
              {icon}
            </span>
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
        {action !== undefined && contentVisible && (
          <div className="mt-2" style={{ transition: "opacity 0.5s ease-in-out 0.1s" }}>
            {action}
          </div>
        )}
      </div>
    </div>
  );
}
