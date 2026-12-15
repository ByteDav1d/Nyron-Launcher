import { Icon } from "@/components/ui/Icon";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  ACCENT_PRESETS,
  DEFAULT_RADIUS,
  RADIUS_MAX,
  RADIUS_MIN,
  applyAppearance,
  normalizeHex,
  presetFor,
} from "@/features/appearance/accent";
import { usePatchSettings, useSettings } from "@/features/settings/queries";
import type { Appearance } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { BackgroundSettings } from "./BackgroundSettings";
import { SettingRow, SettingsSection } from "./SettingRow";

/** Settings → Appearance: accent colour, corner radius, glass, nav labels, background. */
export function AppearanceSection() {
  const { t } = useTranslation(["settings"]);
  const { data: settings, error, refetch } = useSettings();
  const { patch } = usePatchSettings();

  if (error) {
    return (
      <SettingsSection title={t("settings:sections.appearance")}>
        <QueryErrorState error={error} onRetry={() => void refetch()} />
      </SettingsSection>
    );
  }
  if (!settings) {
    return (
      <SettingsSection title={t("settings:sections.appearance")}>
        <div className="flex flex-col gap-3 py-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </SettingsSection>
    );
  }

  const appearance = settings.appearance;
  const update = (change: Partial<Appearance>) => {
    patch({ appearance: { ...appearance, ...change } });
  };

  return (
    <SettingsSection title={t("settings:sections.appearance")}>
      <AccentPicker
        value={appearance.accent_color}
        onChange={(accent_color) => {
          update({ accent_color });
        }}
      />
      <RadiusRow
        appearance={appearance}
        onCommit={(corner_radius) => {
          update({ corner_radius });
        }}
      />
      <SettingRow
        label={t("settings:appearance.glass.label")}
        description={t("settings:appearance.glass.description")}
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
      >
        <Switch
          label={t("settings:appearance.navLabels.label")}
          checked={appearance.show_nav_labels}
          onCheckedChange={(show_nav_labels) => {
            update({ show_nav_labels });
          }}
        />
      </SettingRow>
      <BackgroundSettings appearance={appearance} onChange={update} />
    </SettingsSection>
  );
}

function AccentPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const { t } = useTranslation(["settings"]);
  const hexId = useId();
  // `null` while the user is not editing: the field then shows the saved value.
  const [editing, setEditing] = useState<string | null>(null);
  const draft = editing ?? value;

  const active = presetFor(value);
  const commitDraft = () => {
    const normalized = normalizeHex(draft);
    setEditing(null);
    if (normalized !== null && normalized !== value.toUpperCase()) onChange(normalized);
  };
  const draftInvalid = normalizeHex(draft) === null;

  return (
    <div className="border-b border-border py-4">
      <p className="font-display text-[15px] text-text-1">
        {t("settings:appearance.accent.label")}
      </p>
      <p className="mt-1 text-small text-text-2">{t("settings:appearance.accent.description")}</p>
      <div
        role="radiogroup"
        aria-label={t("settings:appearance.accent.label")}
        className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-2"
      >
        {ACCENT_PRESETS.map((preset) => {
          const selected = preset.key === active;
          const name = t(`settings:appearance.accent.presets.${preset.key}`);
          return (
            <Tooltip key={preset.key} content={name}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={name}
                onClick={() => {
                  onChange(preset.color);
                }}
                style={{ backgroundColor: preset.color }}
                className={cn(
                  "grid aspect-square place-items-center rounded-sm border-2 border-b-4 border-black/40 shadow-3d transition-[transform,box-shadow] duration-(--nyr-dur-hover) ease-nyr hover:-translate-y-0.5 hover:shadow-3d-hover active:translate-y-px active:shadow-3d-press",
                  selected && "outline-2 outline-offset-2 outline-text-1",
                )}
              >
                {selected && (
                  <Icon
                    icon="solar:check-circle-bold"
                    aria-hidden
                    className="size-5 text-black/70"
                  />
                )}
              </button>
            </Tooltip>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor={hexId} className="text-body text-text-2">
          {t("settings:appearance.accent.custom")}
        </label>
        <input
          type="color"
          aria-label={t("settings:appearance.accent.pick")}
          value={normalizeHex(value)?.toLowerCase() ?? "#c45ff0"}
          onChange={(event) => {
            const normalized = normalizeHex(event.target.value);
            if (normalized !== null) onChange(normalized);
          }}
          className="h-9 w-12 cursor-pointer rounded-sm border border-border-strong bg-bg-0 p-0.5"
        />
        <input
          id={hexId}
          type="text"
          spellCheck={false}
          maxLength={7}
          value={draft}
          aria-invalid={draftInvalid || undefined}
          onChange={(event) => {
            setEditing(event.target.value);
          }}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") commitDraft();
          }}
          className="selectable h-9 w-28 rounded-sm border border-border-strong bg-bg-0 px-2 font-mono text-body text-text-1 uppercase focus:border-primary focus:outline-none aria-invalid:border-danger"
        />
        {active === undefined && (
          <span className="text-small text-text-3">
            {t("settings:appearance.accent.customActive")}
          </span>
        )}
      </div>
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
        <span className="w-12 text-right font-mono text-small text-text-2">
          {t("settings:appearance.radius.value", { value: preview })}
        </span>
      </div>
    </SettingRow>
  );
}
