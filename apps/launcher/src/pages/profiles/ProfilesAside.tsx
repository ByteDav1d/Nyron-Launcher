import { BarChart3, Folders, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions } from "@/features/game/queries";
import { formatDate, formatNumber } from "@/lib/format";

function Row({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 text-body">
      <span className="text-text-2">{label}</span>
      <span className={mono ? "font-mono text-text-1" : "text-text-1"}>{value}</span>
    </div>
  );
}

/** Real statistics of Mojang's version list. */
function VersionOverview() {
  const { t, i18n } = useTranslation("profiles");
  const versions = useMinecraftVersions();
  const data = versions.data;
  const lang = i18n.language;
  const count = (pred: (kind: string) => boolean) =>
    formatNumber(data?.versions.filter((v) => pred(v.kind)).length ?? 0, lang);
  const oldest = data?.versions.at(-1);
  return (
    <Panel title={t("overview.title")} icon={<BarChart3 size={14} strokeWidth={1.75} />}>
      {data === undefined ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          <Row label={t("overview.newest")} value={data.latest_release} />
          <Row label={t("overview.releases")} value={count((k) => k === "release")} />
          <Row label={t("overview.snapshots")} value={count((k) => k === "snapshot")} />
          <Row
            label={t("overview.old")}
            value={count((k) => k === "old_beta" || k === "old_alpha")}
          />
          {oldest !== undefined && (
            <Row
              label={t("overview.oldest")}
              value={`${oldest.id} · ${formatDate(oldest.release_time, lang)}`}
              mono={false}
            />
          )}
        </div>
      )}
    </Panel>
  );
}

/** Profile groups. Phase 0 has no profiles, so only "All" with the real count 0 exists. */
export function ProfilesAside() {
  const { t, i18n } = useTranslation("profiles");
  return (
    <>
      <Panel
        title={t("groups.title")}
        icon={<Folders size={14} strokeWidth={1.75} />}
        actions={
          <Gated feature="profiles">
            <IconButton
              label={t("groups.add")}
              icon={<Plus size={16} strokeWidth={1.75} />}
              className="size-7"
            />
          </Gated>
        }
      >
        <ul>
          <li className="flex items-center justify-between rounded-sm border border-primary/40 bg-primary-soft px-2.5 py-2 text-body text-text-1">
            <span>{t("groups.all")}</span>
            <span className="font-mono text-small text-text-2">
              {formatNumber(0, i18n.language)}
            </span>
          </li>
        </ul>
      </Panel>
      <VersionOverview />
    </>
  );
}
