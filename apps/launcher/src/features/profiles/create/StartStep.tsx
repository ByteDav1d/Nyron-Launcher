/*
 * First wizard page: own profile or bring something along.
 * Adapted from the NoRisk Client launcher (src/components/profiles/ProfileSourceChooser.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Gated } from "@/components/ui/Gated";
import { Icon } from "@/components/ui/Icon";
import { useThemeStore } from "@/features/theme/theme-store";
import { featureVisibility } from "@/lib/features";

const IMPORT_SOURCES = [
  { id: "fromModpack", icon: "solar:box-bold" },
  { id: "fromFile", icon: "solar:file-bold" },
  { id: "fromLauncher", icon: "solar:layers-bold" },
] as const;

function SourceRow({
  icon,
  title,
  text,
  disabled,
}: {
  icon: string;
  title: string;
  text: string;
  disabled?: boolean;
}) {
  const accent = useThemeStore((state) => state.accentColor.value);
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      className="group flex w-full items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      style={{
        borderColor: hovered && disabled !== true ? `${accent}66` : "rgba(255,255,255,0.1)",
        backgroundColor: hovered && disabled !== true ? `${accent}12` : "rgba(255,255,255,0.02)",
      }}
    >
      <Icon
        icon={icon}
        className="h-5 w-5 shrink-0 text-white/35 transition-colors group-hover:text-white"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-minecraft text-sm text-white/85">{title}</span>
        <span className="block truncate font-minecraft text-xs text-white/40">{text}</span>
      </span>
    </button>
  );
}

export function StartStep({ onCustom }: { onCustom: () => void }) {
  const { t } = useTranslation("profiles");
  const accent = useThemeStore((state) => state.accentColor.value);
  const [hovered, setHovered] = useState(false);
  const importsVisible = featureVisibility("profile_import") !== "hidden";

  return (
    <div className="space-y-4 px-2 pt-1 pb-2">
      <button
        type="button"
        onClick={onCustom}
        onMouseEnter={() => {
          setHovered(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
        }}
        className="flex w-full items-center gap-5 rounded-lg border-2 px-6 py-5 text-left transition-colors"
        style={{ borderColor: `${accent}80`, backgroundColor: `${accent}${hovered ? "1f" : "12"}` }}
      >
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accent}26` }}
        >
          <Icon icon="solar:widget-add-bold" className="h-7 w-7" style={{ color: accent }} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-minecraft text-xl text-white normal-case">
            {t("create.custom.title")}
          </span>
          <span className="mt-1 block font-minecraft text-sm leading-relaxed text-white/55">
            {t("create.custom.text")}
          </span>
        </span>
        <Icon
          icon="solar:arrow-right-bold"
          className="h-5 w-5 shrink-0"
          style={{ color: accent }}
        />
      </button>

      {importsVisible && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="font-minecraft text-[10px] tracking-wider text-white/35 uppercase">
              {t("create.bringAlong")}
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          <div className="space-y-2">
            {IMPORT_SOURCES.map((source) => (
              <Gated key={source.id} feature="profile_import" block>
                <SourceRow
                  icon={source.icon}
                  title={t(`create.${source.id}.title`)}
                  text={t(`create.${source.id}.text`)}
                />
              </Gated>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
