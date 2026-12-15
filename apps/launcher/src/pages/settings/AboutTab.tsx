import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppInfo } from "@/features/app/queries";
import { formatDateTime } from "@/lib/format";

import { OSS_COMPONENTS } from "./licenses";
import { SettingsSection } from "./SettingRow";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 border-b border-white/10 py-2 last:border-b-0">
      <dt className="w-36 shrink-0 font-minecraft text-sm text-white/50">{label}</dt>
      <dd className="selectable min-w-0 truncate font-minecraft text-sm text-white">{value}</dd>
    </div>
  );
}

/** Settings → About: version, legal notice and open-source components. */
export function AboutTab() {
  const { t, i18n } = useTranslation(["settings", "common"]);
  const { data: info, error, refetch } = useAppInfo();
  const unknown = t("settings:about.unknown");

  return (
    <div className="space-y-6">
      <SettingsSection id="about" title={t("settings:sub.about")} icon="solar:info-circle-bold">
        <div className="flex items-center gap-4 border-b border-white/10 py-4">
          <img src={logo} alt="" className="h-16 w-16" draggable={false} />
          <div>
            <p className="font-smallcaps text-2xl text-white">{t("common:app.name")}</p>
            <p className="font-minecraft text-sm text-white/60">{t("settings:about.tagline")}</p>
          </div>
        </div>
        <div className="py-2">
          {info ? (
            <dl>
              <InfoRow label={t("settings:about.version")} value={info.version} />
              <InfoRow
                label={t("settings:about.buildDate")}
                value={
                  info.build_date === null
                    ? unknown
                    : formatDateTime(info.build_date, i18n.language)
                }
              />
              <InfoRow
                label={t("settings:about.buildType")}
                value={info.debug_build ? t("settings:about.debug") : t("settings:about.release")}
              />
              <InfoRow
                label={t("settings:about.webview")}
                value={info.webview_version ?? unknown}
              />
              <InfoRow label={t("settings:about.identifier")} value={info.identifier} />
              <InfoRow label={t("settings:about.platform")} value={`${info.os} ${info.arch}`} />
            </dl>
          ) : error ? (
            <QueryErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <Skeleton className="h-40" />
          )}
        </div>
      </SettingsSection>

      <SettingsSection id="legal" title={t("settings:sub.legal")} icon="solar:shield-check-bold">
        <div className="space-y-2 py-3">
          <p className="font-minecraft text-sm leading-relaxed text-white">
            {t("common:disclaimer")}
          </p>
          <p className="font-minecraft text-xs text-white/50">{t("settings:about.trademark")}</p>
          <p className="font-minecraft text-xs text-white/50">{t("settings:about.privacy")}</p>
        </div>
      </SettingsSection>

      <SettingsSection
        id="licenses"
        title={t("settings:sub.licenses")}
        icon="solar:code-square-bold"
        description={t("settings:about.licensesDescription")}
      >
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 py-2">
          {OSS_COMPONENTS.map((component) => (
            <li
              key={component.name}
              className="flex justify-between gap-2 border-b border-white/5 py-1.5 font-minecraft text-sm"
            >
              <span className="text-white">{component.name}</span>
              <span className="text-white/45">{component.license}</span>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  );
}
