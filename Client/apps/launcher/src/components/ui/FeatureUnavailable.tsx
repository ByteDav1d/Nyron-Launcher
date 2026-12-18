import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { featurePhase, type FeatureKey } from "@/lib/features";

import { EmptyState } from "./EmptyState";

type NamedFeature =
  "accounts" | "profiles" | "content" | "skins" | "capes" | "screenshots" | "servers";

/** Page-level honest state for a feature that is not implemented yet. */
export function FeatureUnavailable({
  feature,
  compact = false,
}: {
  feature: NamedFeature & FeatureKey;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <EmptyState
      compact={compact}
      icon={
        <Icon icon="solar:hourglass-bold" width={compact ? 18 : 24} height={compact ? 18 : 24} />
      }
      title={t("feature.unavailableTitle", { feature: t(`featureNames.${feature}`) })}
      description={
        import.meta.env.DEV
          ? t("feature.unavailableDev", { phase: featurePhase(feature) })
          : t("feature.unavailableRelease")
      }
    />
  );
}
