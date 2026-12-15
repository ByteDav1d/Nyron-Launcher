import { Icon } from "@/components/ui/Icon";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Gated } from "@/components/ui/Gated";
import { featureVisibility } from "@/lib/features";

function SourceRow({
  icon,
  title,
  text,
  disabled,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-sm border border-border bg-bg-0/50 px-4 py-3 text-left transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-border-strong enabled:hover:bg-bg-3 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="text-text-3">{icon}</span>
      <span className="min-w-0">
        <span className="block font-display text-[15px] text-text-1">{title}</span>
        <span className="block text-small text-text-2">{text}</span>
      </span>
    </button>
  );
}

/** First wizard page: own profile or bring something along (imports arrive in phase 4). */
export function StartStep({ onCustom }: { onCustom: () => void }) {
  const { t } = useTranslation("profiles");
  const importsVisible = featureVisibility("profile_import") !== "hidden";
  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onCustom}
        className="group flex items-center gap-4 rounded-sm border border-primary/70 bg-primary-soft/40 p-4 text-left transition-[border-color,box-shadow] duration-(--nyr-dur-hover) ease-nyr hover:border-primary hover:shadow-(--nyr-glow)"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-bg-2 text-primary">
          <Icon icon="solar:add-square-bold" width={26} height={26} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[20px] text-text-1">
            {t("create.custom.title")}
          </span>
          <span className="block text-body text-text-2">{t("create.custom.text")}</span>
        </span>
        <Icon
          icon="solar:arrow-right-bold"
          width={20}
          height={20}
          className="text-primary transition-transform duration-(--nyr-dur-hover) group-hover:translate-x-1"
        />
      </button>

      {importsVisible && (
        <>
          <div className="flex items-center gap-3 text-label text-text-3">
            <span className="h-px flex-1 bg-border" />
            {t("create.bringAlong")}
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="flex flex-col gap-2">
            <Gated feature="profile_import">
              <SourceRow
                icon={<Icon icon="solar:box-minimalistic-bold" width={18} height={18} />}
                title={t("create.fromModpack.title")}
                text={t("create.fromModpack.text")}
              />
            </Gated>
            <Gated feature="profile_import">
              <SourceRow
                icon={<Icon icon="solar:zip-file-bold" width={18} height={18} />}
                title={t("create.fromFile.title")}
                text={t("create.fromFile.text")}
              />
            </Gated>
            <Gated feature="profile_import">
              <SourceRow
                icon={<Icon icon="solar:layers-bold" width={18} height={18} />}
                title={t("create.fromLauncher.title")}
                text={t("create.fromLauncher.text")}
              />
            </Gated>
          </div>
        </>
      )}
    </div>
  );
}
