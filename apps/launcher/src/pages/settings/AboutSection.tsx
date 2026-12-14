import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppInfo } from "@/features/app/queries";
import { useSystemInfo } from "@/features/system/queries";
import { formatBytes, formatDateTime } from "@/lib/format";

import { OSS_COMPONENTS } from "./licenses";
import { SettingsSection } from "./SettingRow";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 py-1.5">
      <dt className="w-36 shrink-0 text-small text-text-3">{label}</dt>
      <dd className="selectable min-w-0 truncate font-mono text-small text-text-1">{value}</dd>
    </div>
  );
}

function SystemBlock() {
  const { t, i18n } = useTranslation("settings");
  const { data: system, error, refetch } = useSystemInfo();
  const unknown = t("about.unknown");
  const bytes = (value: number | null) =>
    value === null ? unknown : formatBytes(value, i18n.language);

  return (
    <div className="border-b border-border py-4">
      <h2 className="text-label mb-2 text-text-2">{t("about.systemTitle")}</h2>
      {system ? (
        <dl>
          <InfoRow label={t("about.os")} value={system.os_name ?? system.os_version ?? unknown} />
          <InfoRow label={t("about.cpu")} value={system.cpu_name ?? unknown} />
          <InfoRow
            label=""
            value={t("about.cpuThreads", {
              cores: system.cpu_cores ?? unknown,
              threads: system.cpu_threads,
            })}
          />
          <InfoRow
            label={t("about.memory")}
            value={t("about.ofTotal", {
              free: bytes(system.memory_available),
              total: bytes(system.memory_total),
            })}
          />
          <InfoRow
            label={t("about.drive")}
            value={
              system.data_drive === null
                ? unknown
                : `${system.data_drive} · ${t("about.ofTotal", {
                    free: bytes(system.data_drive_available),
                    total: bytes(system.data_drive_total),
                  })}`
            }
          />
        </dl>
      ) : error ? (
        <QueryErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <Skeleton className="h-28" />
      )}
    </div>
  );
}

export function AboutSection() {
  const { t, i18n } = useTranslation(["settings", "common"]);
  const { data: info, error, refetch } = useAppInfo();
  const unknown = t("settings:about.unknown");

  return (
    <SettingsSection title={t("settings:sections.about")}>
      <div className="flex items-center gap-4 border-b border-border py-5">
        <img src={logo} alt="" className="size-16" draggable={false} />
        <div>
          <p className="text-app text-text-1">{t("common:app.name")}</p>
          <p className="text-small text-text-2">{t("settings:about.tagline")}</p>
        </div>
      </div>

      <div className="border-b border-border py-4">
        {info ? (
          <dl>
            <InfoRow label={t("settings:about.version")} value={info.version} />
            <InfoRow
              label={t("settings:about.buildDate")}
              value={
                info.build_date === null ? unknown : formatDateTime(info.build_date, i18n.language)
              }
            />
            <InfoRow
              label={t("settings:about.buildType")}
              value={info.debug_build ? t("settings:about.debug") : t("settings:about.release")}
            />
            <InfoRow label={t("settings:about.webview")} value={info.webview_version ?? unknown} />
            <InfoRow label={t("settings:about.identifier")} value={info.identifier} />
            <InfoRow label={t("settings:about.platform")} value={`${info.os} ${info.arch}`} />
          </dl>
        ) : error ? (
          <QueryErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <Skeleton className="h-40" />
        )}
      </div>

      <SystemBlock />

      <div className="border-b border-border py-4">
        <h2 className="text-label mb-2 text-text-2">{t("settings:about.legalTitle")}</h2>
        <p className="font-display text-[13px] leading-5 text-text-1">{t("common:disclaimer")}</p>
        <p className="mt-2 text-small text-text-2">{t("settings:about.trademark")}</p>
        <p className="mt-1 text-small text-text-2">{t("settings:about.privacy")}</p>
      </div>

      <div className="py-4">
        <h2 className="text-label mb-1 text-text-2">{t("settings:about.licensesTitle")}</h2>
        <p className="mb-3 text-small text-text-2">{t("settings:about.licensesDescription")}</p>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 gap-y-1">
          {OSS_COMPONENTS.map((component) => (
            <li key={component.name} className="flex justify-between gap-2 text-small">
              <span className="text-text-1">{component.name}</span>
              <span className="font-mono text-text-3">{component.license}</span>
            </li>
          ))}
        </ul>
      </div>
    </SettingsSection>
  );
}
