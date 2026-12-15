/*
 * Settings → General: language, accent colour, behaviour, interface.
 * Layout adapted from the NoRisk Client launcher (src/components/tabs/settings/GeneralTab.tsx and
 * src/components/ColorPicker.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import {
  ACCENT_PRESETS,
  DEFAULT_RADIUS,
  RADIUS_MAX,
  RADIUS_MIN,
  applyAppearance,
  normalizeHex,
  presetFor,
} from "@/features/appearance/accent";
import { usePatchSettings } from "@/features/settings/queries";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";
import type {
  AnimationMode,
  Appearance,
  CloseBehavior,
  Language,
  Settings,
} from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { SettingRow, SettingsSection } from "./SettingRow";

const LANGUAGES: readonly Language[] = ["system", "de", "en"];
const ANIMATIONS: readonly AnimationMode[] = ["full", "reduced", "off"];

/** Raised square swatch (reference colour picker). */
const SWATCH_3D =
  "cursor-pointer shadow-[0_4px_0_rgba(0,0,0,0.2),0_6px_10px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.3)] hover:-translate-y-[2px] hover:shadow-[0_5px_0_rgba(0,0,0,0.15),0_8px_15px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.4)] active:translate-y-[1px] active:shadow-[0_2px_0_rgba(0,0,0,0.1),0_3px_5px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)]";

export function GeneralTab({ settings }: { settings: Settings }) {
  const { t } = useTranslation(["settings", "common"]);
  const { patch } = usePatchSettings();
  const appearance = settings.appearance;
  const update = (change: Partial<Appearance>) => {
    patch({ appearance: { ...appearance, ...change } });
  };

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
    <div className="space-y-6">
      <SettingsSection
        id="language"
        title={t("settings:sub.language")}
        icon="solar:global-bold"
        keywords={["sprache", "language", "locale"]}
        description={t("settings:general.language.description")}
      >
        <SettingRow label={t("settings:general.language.label")}>
          <div className="w-56">
            <Select
              label={t("settings:general.language.label")}
              value={settings.language}
              options={LANGUAGES.map((value) => ({
                value,
                label: t(`settings:general.language.${value}`),
              }))}
              onChange={(value) => {
                const language = LANGUAGES.find((entry) => entry === value);
                if (language !== undefined) patch({ language });
              }}
            />
          </div>
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        id="accent"
        title={t("settings:sub.accent")}
        icon="solar:palette-bold"
        keywords={["color", "colour", "farbe", "akzent", "accent", "theme"]}
        description={t("settings:appearance.accent.description")}
      >
        <AccentPicker
          value={appearance.accent_color}
          onChange={(accent_color) => {
            update({ accent_color });
          }}
        />
      </SettingsSection>

      <SettingsSection
        id="behaviour"
        title={t("settings:sub.behaviour")}
        icon="solar:tuning-2-bold"
        keywords={["behaviour", "behavior", "verhalten"]}
      >
        <SettingRow
          label={t("settings:general.close.label")}
          description={t("settings:general.close.description")}
          searchKeywords={["tray", "close", "schließen"]}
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
          searchKeywords={["animation", "motion", "bewegung"]}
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

      <SettingsSection
        id="interface"
        title={t("settings:sub.interface")}
        icon="solar:slider-horizontal-bold"
        keywords={["interface", "oberfläche", "ui"]}
      >
        <RadiusRow
          appearance={appearance}
          onCommit={(corner_radius) => {
            update({ corner_radius });
          }}
        />
        <SettingRow
          label={t("settings:appearance.glass.label")}
          description={t("settings:appearance.glass.description")}
          searchKeywords={["blur", "glas", "glass"]}
        >
          <Switch
            label={t("settings:appearance.glass.label")}
            checked={appearance.glass_blur}
            onCheckedChange={(glass_blur) => {
              update({ glass_blur });
            }}
          />
        </SettingRow>
        <SettingRow
          label={t("settings:appearance.navLabels.label")}
          description={t("settings:appearance.navLabels.description")}
          searchKeywords={["navigation", "labels", "sidebar"]}
        >
          <Switch
            label={t("settings:appearance.navLabels.label")}
            checked={appearance.show_nav_labels}
            onCheckedChange={(show_nav_labels) => {
              update({ show_nav_labels });
            }}
          />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}

function AccentPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const { t } = useTranslation(["settings"]);
  const active = presetFor(value);
  const current = normalizeHex(value) ?? value;

  return (
    <div className="flex flex-col items-stretch gap-4 py-3 sm:flex-row sm:items-center sm:gap-6">
      <div
        role="radiogroup"
        aria-label={t("settings:appearance.accent.label")}
        className="flex flex-1 flex-wrap gap-3 p-1"
      >
        {ACCENT_PRESETS.map((preset) => {
          const selected = preset.key === active;
          return (
            <button
              key={preset.key}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={t(`settings:appearance.accent.presets.${preset.key}`)}
              title={t(`settings:appearance.accent.presets.${preset.key}`)}
              onClick={() => {
                onChange(preset.color);
              }}
              style={{ backgroundColor: preset.color }}
              className={cn(
                "relative h-10 w-10 rounded-md transition-all duration-200",
                SWATCH_3D,
                selected && "ring-2 ring-white ring-offset-2 ring-offset-black/50",
              )}
            >
              {selected && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-6 w-6 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <label
        className="group relative flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-white/20 px-4 py-3 transition-all duration-200 hover:border-white/30"
        title={t("settings:appearance.accent.pick")}
      >
        <span
          className="h-8 w-8 rounded-md border-2 border-white/20 shadow-lg transition-transform group-hover:scale-105"
          style={{ backgroundColor: current }}
        />
        <span className="flex flex-col items-start">
          <span className="font-minecraft text-base text-white/80 transition-colors group-hover:text-white">
            {active === undefined
              ? t("settings:appearance.accent.customActive")
              : t("settings:appearance.accent.custom")}
          </span>
          <span className="font-minecraft text-xs text-white/60 uppercase">{current}</span>
        </span>
        <Icon
          icon="solar:palette-bold"
          className="h-5 w-5 text-white/60 transition-colors group-hover:text-white"
        />
        <input
          type="color"
          aria-label={t("settings:appearance.accent.pick")}
          value={current.toLowerCase()}
          onChange={(event) => {
            const normalized = normalizeHex(event.target.value);
            if (normalized !== null) onChange(normalized);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

function RadiusRow({
  appearance,
  onCommit,
}: {
  appearance: Appearance;
  onCommit: (radius: number) => void;
}) {
  const { t } = useTranslation(["settings"]);
  // Value while dragging (applied live, persisted on release); `null` shows the saved value.
  const [dragging, setDragging] = useState<number | null>(null);
  const preview = dragging ?? appearance.corner_radius;

  return (
    <SettingRow
      label={t("settings:appearance.radius.label")}
      description={t("settings:appearance.radius.description", { value: DEFAULT_RADIUS })}
      searchKeywords={["radius", "rundung", "corner", "ecken"]}
    >
      <div className="flex w-64 items-center gap-3">
        <Slider
          label={t("settings:appearance.radius.label")}
          value={preview}
          min={RADIUS_MIN}
          max={RADIUS_MAX}
          step={1}
          marker={DEFAULT_RADIUS}
          onChange={(radius) => {
            setDragging(radius);
            applyAppearance({ ...appearance, corner_radius: radius });
          }}
          onCommit={(radius) => {
            setDragging(null);
            onCommit(radius);
          }}
        />
        <span className="w-14 text-right font-minecraft text-sm whitespace-nowrap text-white/70">
          {t("settings:appearance.radius.value", { value: preview })}
        </span>
      </div>
    </SettingRow>
  );
}
