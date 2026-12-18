/*
 * Settings → Background: the animated effect behind the pages and an own background picture.
 */
import { useTranslation } from "react-i18next";

import { usePatchSettings } from "@/features/settings/queries";
import type { Appearance, Settings } from "@/lib/ipc/bindings";

import { BackgroundEffectRows, CustomBackgroundRows } from "./BackgroundSettings";
import { SettingsSection } from "./SettingRow";

export function AppearanceTab({ settings }: { settings: Settings }) {
  const { t } = useTranslation(["settings"]);
  const { patch } = usePatchSettings();
  const { appearance } = settings;
  const change = (part: Partial<Appearance>) => {
    patch({ appearance: { ...appearance, ...part } });
  };

  return (
    <div className="space-y-6">
      <SettingsSection
        id="background"
        icon="solar:stars-bold"
        title={t("settings:sub.background")}
        keywords={["background", "hintergrund", "effect", "effekt", "grid", "particles"]}
      >
        <BackgroundEffectRows appearance={appearance} onChange={change} />
      </SettingsSection>
      <SettingsSection
        id="customBackground"
        icon="solar:gallery-bold"
        title={t("settings:sub.customBackground")}
        keywords={["image", "bild", "wallpaper", "background", "hintergrund"]}
      >
        <CustomBackgroundRows appearance={appearance} onChange={change} />
      </SettingsSection>
    </div>
  );
}
