/*
 * Settings → General: language, accent colour, behaviour (closing, animations) and interface
 * (corner radius, glass, navigation labels).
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
  applyAppearance,
  DEFAULT_RADIUS,
  normalizeHex,
  presetFor,
  RADIUS_MAX,
  RADIUS_MIN,
} from "@/features/appearance/accent";
import { usePatchSettings } from "@/features/settings/queries";
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";
import type {
  AnimationMode,
  Appearance,
  CloseBehavior,
  Language,
  Settings,
} from "@/lib/ipc/bindings";

import { SettingRow, SettingsSection } from "./SettingRow";

const LANGUAGES: readonly Language[] = ["system", "de", "en"];
const ANIMATIONS: readonly AnimationMode[] = ["full", "reduced", "off"];

/** Colour swatch that stands out of the page, lifts on hover and sinks when pressed. */
const SWATCH = [
  "relative h-10 w-10 rounded-md transition-all duration-200 cursor-pointer",
  "shadow-[0_4px_0_rgba(0,0,0,0.2),0_6px_10px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.3)]",
  "hover:-translate-y-[2px] hover:shadow-[0_5px_0_rgba(0,0,0,0.15),0_8px_15px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.4)]",
  "active:translate-y-[1px] active:shadow-[0_2px_0_rgba(0,0,0,0.1),0_3px_5px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)]",
].join(" ");

interface TabProps {
  settings: Settings;
  patch: (change: Partial<Settings>) => void;
  change: (part: Partial<Appearance>) => void;
}

export function GeneralTab({ settings }: { settings: Settings }) {
  const { patch } = usePatchSettings();
  const change = (part: Partial<Appearance>) => {
    patch({ appearance: { ...settings.appearance, ...part } });
  };
  const props = { settings, patch, change };
  return (
    <div className="space-y-6">
      <LanguageSection {...props} />
      <AccentSection {...props} />
      <BehaviourSection {...props} />
      <InterfaceSection {...props} />
    </div>
  );
}

function LanguageSection({ settings, patch }: TabProps) {
  const { t } = useTranslation(["settings"]);
  const label = t("settings:general.language.label");
  return (
    <SettingsSection
      id="language"
      icon="solar:global-bold"
      title={t("settings:sub.language")}
      description={t("settings:general.language.description")}
      keywords={["sprache", "language", "locale"]}
    >
      <SettingRow label={label}>
        <div className="w-56">
          <Select
            label={label}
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
  );
}

function AccentSection({ settings, change }: TabProps) {
  const { t } = useTranslation(["settings"]);
  return (
    <SettingsSection
      id="accent"
      icon="solar:palette-bold"
      title={t("settings:sub.accent")}
      description={t("settings:appearance.accent.description")}
      keywords={["color", "colour", "farbe", "akzent", "accent", "theme"]}
    >
      <AccentPicker
        value={settings.appearance.accent_color}
        onChange={(accent_color) => {
          change({ accent_color });
        }}
      />
    </SettingsSection>
  );
}

/** Close choices; "to the tray" only when the tray is part of the build. */
function useCloseOptions() {
  const { t } = useTranslation(["settings", "common"]);
  const exit = { value: "exit" as const, label: t("settings:general.close.exit") };
  if (featureVisibility("tray") === "hidden") return [exit];
  const ready = isFeatureEnabled("tray");
  return [
    exit,
    {
      value: "minimize_to_tray" as const,
      label: t("settings:general.close.tray"),
      disabled: !ready,
      tooltip: ready ? undefined : t("common:feature.unavailable", { phase: featurePhase("tray") }),
    },
  ];
}

function BehaviourSection({ settings, patch }: TabProps) {
  const { t } = useTranslation(["settings"]);
  const closeOptions = useCloseOptions();
  return (
    <SettingsSection
      id="behaviour"
      icon="solar:tuning-2-bold"
      title={t("settings:sub.behaviour")}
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
  );
}

function InterfaceSection({ settings, change }: TabProps) {
  const { t } = useTranslation(["settings"]);
  const { appearance } = settings;
  return (
    <SettingsSection
      id="interface"
      icon="solar:slider-horizontal-bold"
      title={t("settings:sub.interface")}
      keywords={["interface", "oberfläche", "ui"]}
    >
      <RadiusRow
        label={t("settings:appearance.radius.label")}
        searchKeywords={["radius", "rundung", "corner", "ecken"]}
        appearance={appearance}
        onCommit={(corner_radius) => {
          change({ corner_radius });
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
            change({ glass_blur });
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
            change({ show_nav_labels });
          }}
        />
      </SettingRow>
    </SettingsSection>
  );
}

function Check() {
  return (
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
  );
}

function AccentPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const { t } = useTranslation(["settings"]);
  const preset = presetFor(value);
  const hex = normalizeHex(value) ?? value;
  return (
    <div className="flex flex-col items-stretch gap-4 py-3 sm:flex-row sm:items-center sm:gap-6">
      <div
        role="radiogroup"
        aria-label={t("settings:appearance.accent.label")}
        className="flex flex-1 flex-wrap gap-3 p-1"
      >
        {ACCENT_PRESETS.map(({ key, color }) => {
          const name = t(`settings:appearance.accent.presets.${key}`);
          const chosen = key === preset;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={chosen}
              aria-label={name}
              title={name}
              style={{ backgroundColor: color }}
              onClick={() => {
                onChange(color);
              }}
              className={cn(
                SWATCH,
                chosen && "ring-2 ring-white ring-offset-2 ring-offset-black/50",
              )}
            >
              {chosen && <Check />}
            </button>
          );
        })}
      </div>
      <label
        title={t("settings:appearance.accent.pick")}
        className="group relative flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-white/20 px-4 py-3 transition-all duration-200 hover:border-white/30"
      >
        <span
          style={{ backgroundColor: hex }}
          className="h-8 w-8 rounded-md border-2 border-white/20 shadow-lg transition-transform group-hover:scale-105"
        />
        <span className="flex flex-col items-start">
          <span className="font-minecraft text-base text-white/80 transition-colors group-hover:text-white">
            {t(
              preset === undefined
                ? "settings:appearance.accent.customActive"
                : "settings:appearance.accent.custom",
            )}
          </span>
          <span className="font-minecraft text-xs text-white/60 uppercase">{hex}</span>
        </span>
        <Icon
          icon="solar:palette-bold"
          className="h-5 w-5 text-white/60 transition-colors group-hover:text-white"
        />
        <input
          type="color"
          aria-label={t("settings:appearance.accent.pick")}
          value={hex.toLowerCase()}
          onChange={(event) => {
            const picked = normalizeHex(event.target.value);
            if (picked !== null) onChange(picked);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

interface RadiusRowProps {
  label: string;
  /** Read by the settings search, like a `SettingRow`'s. */
  searchKeywords: string[];
  appearance: Appearance;
  onCommit: (radius: number) => void;
}

/** Corner radius: applied live while dragging, saved on release. */
function RadiusRow({ label, searchKeywords, appearance, onCommit }: RadiusRowProps) {
  const { t } = useTranslation(["settings"]);
  const [live, setLive] = useState<number | null>(null);
  const shown = live ?? appearance.corner_radius;
  return (
    <SettingRow
      label={label}
      description={t("settings:appearance.radius.description", { value: DEFAULT_RADIUS })}
      searchKeywords={searchKeywords}
    >
      <div className="flex w-64 items-center gap-3">
        <Slider
          label={label}
          value={shown}
          min={RADIUS_MIN}
          max={RADIUS_MAX}
          step={1}
          marker={DEFAULT_RADIUS}
          onChange={(radius) => {
            setLive(radius);
            applyAppearance({ ...appearance, corner_radius: radius });
          }}
          onCommit={(radius) => {
            setLive(null);
            onCommit(radius);
          }}
        />
        <span className="w-14 text-right font-minecraft text-sm whitespace-nowrap text-white/70">
          {t("settings:appearance.radius.value", { value: shown })}
        </span>
      </div>
    </SettingRow>
  );
}
