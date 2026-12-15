/*
 * Settings → Background: effect, quality and own background image.
 * Layout adapted from the NoRisk Client launcher (src/components/tabs/settings/AppearanceTab.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useTranslation } from "react-i18next";

import { usePatchSettings } from "@/features/settings/queries";
import type { Appearance, Settings } from "@/lib/ipc/bindings";

import { BackgroundEffectRows, CustomBackgroundRows } from "./BackgroundSettings";
import { SettingsSection } from "./SettingRow";

export function AppearanceTab({ settings }: { settings: Settings }) {
  const { t } = useTranslation(["settings"]);
  const { patch } = usePatchSettings();
  const appearance = settings.appearance;
  const update = (change: Partial<Appearance>) => {
    patch({ appearance: { ...appearance, ...change } });
  };

  return (
    <div className="space-y-6">
      <SettingsSection
        id="background"
        title={t("settings:sub.background")}
        icon="solar:stars-bold"
        keywords={["background", "hintergrund", "effect", "effekt", "grid", "particles"]}
      >
        <BackgroundEffectRows appearance={appearance} onChange={update} />
      </SettingsSection>
      <SettingsSection
        id="customBackground"
        title={t("settings:sub.customBackground")}
        icon="solar:gallery-bold"
        keywords={["image", "bild", "wallpaper", "background", "hintergrund"]}
      >
        <CustomBackgroundRows appearance={appearance} onChange={update} />
      </SettingsSection>
    </div>
  );
}
