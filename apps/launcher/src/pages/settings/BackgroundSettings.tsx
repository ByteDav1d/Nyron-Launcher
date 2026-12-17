import { useMutation, useQueryClient } from "@tanstack/react-query";
import { open } from "@tauri-apps/plugin-dialog";
import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import { toast } from "@/components/ui/toast-store";
import type {
  Appearance,
  BackgroundEffect,
  CustomBackground,
  EffectQuality,
} from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { errorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";

import { SettingRow } from "./SettingRow";

const EFFECTS: readonly BackgroundEffect[] = ["grid", "particles", "plain", "off"];
const QUALITIES: readonly EffectQuality[] = ["low", "medium", "high"];
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

export interface BackgroundSettingsProps {
  appearance: Appearance;
  onChange: (change: Partial<Appearance>) => void;
}

/** Background effect and its quality. */
export function BackgroundEffectRows({ appearance, onChange }: BackgroundSettingsProps) {
  const { t } = useTranslation(["settings"]);
  return (
    <>
      <SettingRow
        label={t("settings:appearance.effect.label")}
        description={t("settings:appearance.effect.description")}
      >
        <SegmentedControl
          label={t("settings:appearance.effect.label")}
          value={appearance.background_effect}
          options={EFFECTS.map((value) => ({
            value,
            label: t(`settings:appearance.effect.${value}`),
          }))}
          onChange={(background_effect) => {
            onChange({ background_effect });
          }}
        />
      </SettingRow>
      <SettingRow
        label={t("settings:appearance.quality.label")}
        description={t("settings:appearance.quality.description")}
      >
        <SegmentedControl
          label={t("settings:appearance.quality.label")}
          value={appearance.effect_quality}
          disabled={
            appearance.background_effect !== "particles" && appearance.background_effect !== "grid"
          }
          options={QUALITIES.map((value) => ({
            value,
            label: t(`settings:appearance.quality.${value}`),
          }))}
          onChange={(effect_quality) => {
            onChange({ effect_quality });
          }}
        />
      </SettingRow>
    </>
  );
}

/** Own background image with opacity, blur and where it shows. */
export function CustomBackgroundRows({ appearance, onChange }: BackgroundSettingsProps) {
  const { t } = useTranslation(["settings"]);
  const custom = appearance.custom_background;
  const setCustom = (change: Partial<CustomBackground>) => {
    onChange({ custom_background: { ...custom, ...change } });
  };

  return (
    <>
      <BackgroundImageRow hasImage={custom.file !== null} />
      {custom.file !== null && (
        <>
          <PercentRow
            label={t("settings:appearance.background.opacity")}
            description={t("settings:appearance.background.opacityDescription")}
            value={custom.opacity}
            min={10}
            max={100}
            step={5}
            format={(value) => t("settings:appearance.background.percent", { value })}
            onCommit={(opacity) => {
              setCustom({ opacity });
            }}
          />
          <PercentRow
            label={t("settings:appearance.background.blur")}
            description={t("settings:appearance.background.blurDescription")}
            value={custom.blur}
            min={0}
            max={24}
            step={1}
            format={(value) => t("settings:appearance.background.px", { value })}
            onCommit={(blur) => {
              setCustom({ blur });
            }}
          />
          <SettingRow
            label={t("settings:appearance.background.playOnly")}
            description={t("settings:appearance.background.playOnlyDescription")}
          >
            <Switch
              label={t("settings:appearance.background.playOnly")}
              checked={custom.play_only}
              onCheckedChange={(play_only) => {
                setCustom({ play_only });
              }}
            />
          </SettingRow>
          <SettingRow
            label={t("settings:appearance.background.hidesEffect")}
            description={t("settings:appearance.background.hidesEffectDescription")}
          >
            <Switch
              label={t("settings:appearance.background.hidesEffect")}
              checked={custom.hides_effect}
              onCheckedChange={(hides_effect) => {
                setCustom({ hides_effect });
              }}
            />
          </SettingRow>
        </>
      )}
    </>
  );
}

function BackgroundImageRow({ hasImage }: { hasImage: boolean }) {
  const { t } = useTranslation(["settings"]);
  const queryClient = useQueryClient();
  const apply = useMutation({
    mutationFn: commands.appearanceSetBackground,
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.settings, saved);
    },
    onError: (error) => {
      toast.error(t("settings:appearance.background.failed"), errorMessage(error));
    },
  });

  const pick = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      title: t("settings:appearance.background.pickTitle"),
      filters: [{ name: "Image", extensions: IMAGE_EXTENSIONS }],
    });
    if (path !== null) apply.mutate(path);
  };

  return (
    <SettingRow
      label={t("settings:appearance.background.label")}
      description={t("settings:appearance.background.description")}
    >
      <div className="flex gap-2">
        <Button
          tone="neutral"
          size="sm"
          icon={<Icon icon="solar:gallery-add-bold" width={16} height={16} />}
          loading={apply.isPending && apply.variables !== null}
          disabled={apply.isPending}
          onClick={() => void pick()}
        >
          {hasImage
            ? t("settings:appearance.background.replace")
            : t("settings:appearance.background.pick")}
        </Button>
        {hasImage && (
          <Button
            tone="danger"
            size="sm"
            icon={<Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />}
            loading={apply.isPending && apply.variables === null}
            disabled={apply.isPending}
            onClick={() => {
              apply.mutate(null);
            }}
          >
            {t("settings:appearance.background.remove")}
          </Button>
        )}
      </div>
    </SettingRow>
  );
}

interface PercentRowProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onCommit: (value: number) => void;
}

/** Slider row that saves once on release; `null` while not dragging shows the saved value. */
function PercentRow({
  label,
  description,
  value,
  min,
  max,
  step,
  format,
  onCommit,
}: PercentRowProps) {
  const [dragging, setDragging] = useState<number | null>(null);
  const shown = dragging ?? value;
  return (
    <SettingRow label={label} description={description}>
      <div className="flex w-64 items-center gap-3">
        <Slider
          label={label}
          value={shown}
          min={min}
          max={max}
          step={step}
          onChange={setDragging}
          onCommit={(next) => {
            setDragging(null);
            onCommit(next);
          }}
        />
        <span className="w-14 text-right font-minecraft text-sm whitespace-nowrap text-white/70">
          {format(shown)}
        </span>
      </div>
    </SettingRow>
  );
}
