/*
 * First page of the profile wizard: the large "own profile" choice, and below it the ways to bring
 * an existing profile along (modpack, file, other launcher).
 */
import { useTranslation } from "react-i18next";

import { Gated } from "@/components/ui/Gated";
import { Icon } from "@/components/ui/Icon";
import { featureVisibility } from "@/lib/features";

const SOURCES = [
  { key: "fromModpack", icon: "solar:box-bold" },
  { key: "fromFile", icon: "solar:file-bold" },
  { key: "fromLauncher", icon: "solar:layers-bold" },
] as const;

const SOURCE_ROW =
  "group flex w-full items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)] enabled:hover:border-(--accent-a66) enabled:hover:bg-(--accent-a12)";

interface SourceProps {
  icon: string;
  title: string;
  text: string;
  disabled?: boolean;
}

function Source({ icon, title, text, disabled }: SourceProps) {
  return (
    <button type="button" disabled={disabled} className={SOURCE_ROW}>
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

function OwnProfile({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation("profiles");
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-5 rounded-lg border-2 border-(--accent-a80) bg-(--accent-a12) px-6 py-5 text-left transition-colors hover:bg-(--accent-a1f)"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-(--accent-a26)">
        <Icon icon="solar:widget-add-bold" className="h-7 w-7" style={{ color: "var(--accent)" }} />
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
        style={{ color: "var(--accent)" }}
      />
    </button>
  );
}

export function StartStep({ onCustom }: { onCustom: () => void }) {
  const { t } = useTranslation("profiles");
  const showImports = featureVisibility("profile_import") !== "hidden";
  return (
    <div className="space-y-4 px-2 pt-1 pb-2">
      <OwnProfile onClick={onCustom} />
      {showImports && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="font-minecraft text-[10px] tracking-wider text-white/35 uppercase">
              {t("create.bringAlong")}
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          <div className="space-y-2">
            {SOURCES.map(({ key, icon }) => (
              <Gated key={key} feature="profile_import" block>
                <Source
                  icon={icon}
                  title={t(`create.${key}.title`)}
                  text={t(`create.${key}.text`)}
                />
              </Gated>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
