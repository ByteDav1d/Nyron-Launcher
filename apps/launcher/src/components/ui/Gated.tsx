import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { featurePhase, featureVisibility, type FeatureKey } from "@/lib/features";

import { Tooltip } from "./Tooltip";

export interface GatedProps {
  feature: FeatureKey;
  /** A single interactive element (button, input …) that accepts `disabled`. */
  children: ReactElement<{ disabled?: boolean }>;
  /** Rendered instead of nothing when the feature is hidden (release builds). */
  fallback?: ReactNode;
  /** Full-width wrapper for block-level children (rows, list entries). */
  block?: boolean;
}

/**
 * Feature-flag gate (PROJECT_BRIEF 3.1): enabled → child as is; development build → child
 * disabled with the tooltip "Not available yet (Phase X)"; release build → not rendered.
 */
export function Gated({ feature, children, fallback = null, block = false }: GatedProps) {
  const { t } = useTranslation();
  const visibility = featureVisibility(feature);
  if (visibility === "enabled") return children;
  if (visibility === "hidden") return <>{fallback}</>;
  const disabledChild = isValidElement(children)
    ? cloneElement(children, { disabled: true })
    : children;
  return (
    <Tooltip content={t("feature.unavailable", { phase: featurePhase(feature) })}>
      {/* Disabled elements emit no pointer events; the wrapper keeps the tooltip reachable. */}
      <span
        tabIndex={0}
        className={
          block ? "flex w-full cursor-not-allowed" : "inline-flex cursor-not-allowed rounded-sm"
        }
      >
        {disabledChild}
      </span>
    </Tooltip>
  );
}
