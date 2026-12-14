import { useTranslation } from "react-i18next";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePatchSettings, useSettings } from "@/features/settings/queries";
import type { AnimationMode, CloseBehavior, Language } from "@/lib/ipc/bindings";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";

import { SettingRow, SettingsSection } from "./SettingRow";

const LANGUAGES: readonly Language[] = ["system", "de", "en"];
const ANIMATIONS: readonly AnimationMode[] = ["full", "reduced", "off"];

export function GeneralSection() {
  const { t } = useTranslation(["settings", "common"]);
  const { data: settings, error, refetch } = useSettings();
  const { patch } = usePatchSettings();

  if (error) {
    return (
      <SettingsSection title={t("settings:sections.general")}>
        <QueryErrorState error={error} onRetry={() => void refetch()} />
      </SettingsSection>
    );
  }

  if (!settings) {
    return (
      <SettingsSection title={t("settings:sections.general")}>
        <div className="flex flex-col gap-3 py-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </SettingsSection>
    );
  }

  const trayVisibility = featureVisibility("tray");
  const closeOptions =
    trayVisibility === "hidden"
      ? [{ value: "exit" as const, label: t("settings:general.close.exit") }]
      : [
          { value: "exit" as const, label: t("settings:general.close.exit") },
          {
            value: "minimize_to_tray" as const,
            label: t("settings:general.close.tray"),
            disabled: !isFeatureEnabled("tray"),
            tooltip: isFeatureEnabled("tray")
              ? undefined
              : t("common:feature.unavailable", { phase: featurePhase("tray") }),
          },
        ];

  return (
    <SettingsSection title={t("settings:sections.general")}>
      <SettingRow
        label={t("settings:general.language.label")}
        description={t("settings:general.language.description")}
      >
        <SegmentedControl<Language>
          label={t("settings:general.language.label")}
          value={settings.language}
          options={LANGUAGES.map((value) => ({
            value,
            label: t(`settings:general.language.${value}`),
          }))}
          onChange={(language) => {
            patch({ language });
          }}
        />
      </SettingRow>
      <SettingRow
        label={t("settings:general.close.label")}
        description={t("settings:general.close.description")}
      >
        <SegmentedControl<CloseBehavior>
          label={t("settings:general.close.label")}
          value={settings.close_behavior}
          options={closeOptions}
          onChange={(close_behavior) => {
            patch({ close_behavior });
          }}
        />
      </SettingRow>
      <SettingRow
        label={t("settings:general.animations.label")}
        description={t("settings:general.animations.description")}
      >
        <SegmentedControl<AnimationMode>
          label={t("settings:general.animations.label")}
          value={settings.animations}
          options={ANIMATIONS.map((value) => ({
            value,
            label: t(`settings:general.animations.${value}`),
          }))}
          onChange={(animations) => {
            patch({ animations });
          }}
        />
      </SettingRow>
    </SettingsSection>
  );
}
