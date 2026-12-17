/*
 * One search result row.
 * Adapted from the NoRisk Client launcher (src/components/modrinth/v2/ModrinthProjectCardV2.tsx
 * and ui/TagBadge.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 * "Install" writes the file matching the target profile (and its dependencies) into it.
 */
import { useTranslation } from "react-i18next";

import { ActionButton } from "@/components/ui/ActionButton";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast-store";
import { useContentFilters } from "@/features/content/content-store";
import { useContentInstalled, useInstallContent } from "@/features/content/queries";
import { useProfiles } from "@/features/profiles/queries";
import { useThemeStore } from "@/features/theme/theme-store";
import { errorMessage } from "@/lib/errors";
import type { ContentHit } from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";
import { formatNumber } from "@/lib/format";

/** Modrinth category slug → readable label ("game-mechanics" → "Game mechanics"). */
export function categoryLabel(slug: string): string {
  const text = slug.replace(/[-_]/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const MAX_CHIPS = 3;

function TagBadge({ children }: { children: string }) {
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <span
      className="inline-flex min-h-[12px] items-center rounded-sm border px-1.5 py-0.5 font-minecraft text-[0.75em] text-white"
      style={{ backgroundColor: `${accent}20`, borderColor: `${accent}40` }}
    >
      {children}
    </span>
  );
}

/** Install into the target profile, or why that is not possible. */
function InstallButton({ hit }: { hit: ContentHit }) {
  const { t } = useTranslation(["content", "errors"]);
  const contentType = useContentFilters((s) => s.contentType);
  const targetId = useContentFilters((s) => s.targetProfileId);
  const profiles = useProfiles();
  const target = profiles.data?.find((profile) => profile.id === targetId) ?? null;
  const installed = useContentInstalled(target?.id ?? null);
  const install = useInstallContent();

  if (!hit.downloadable) {
    return (
      <ActionButton
        label={t("content:results.onWebsite")}
        icon="solar:square-arrow-right-up-bold"
        size="sm"
        tooltip={t("errors:DistributionBlocked")}
        onClick={() => void commands.openUrl(hit.page_url)}
      />
    );
  }
  const isInstalled =
    installed.data?.some(
      (entry) => entry.provider === hit.provider && entry.project_id === hit.id,
    ) ?? false;
  const reason =
    contentType === "modpack"
      ? t("content:results.modpackLater")
      : target === null
        ? t("content:results.chooseProfile")
        : contentType === "mod" && target.loader.kind === "vanilla"
          ? t("errors:NeedsModLoader")
          : undefined;

  return (
    <ActionButton
      label={
        isInstalled
          ? t("content:results.installed")
          : install.isPending
            ? t("content:results.installing")
            : t("content:results.install")
      }
      icon={isInstalled ? "solar:check-circle-bold" : "solar:download-minimalistic-bold"}
      variant="primary"
      size="sm"
      disabled={reason !== undefined || isInstalled || install.isPending}
      tooltip={reason}
      onClick={() => {
        if (target === null) return;
        install.mutate(
          {
            profile_id: target.id,
            provider: hit.provider,
            project_id: hit.id,
            content_type: contentType,
            title: hit.title,
            world: null,
          },
          {
            onSuccess: (result) => {
              toast.success(
                t("content:install.done", { name: hit.title, profile: target.name }),
                result.dependencies > 0
                  ? t("content:install.dependencies", { count: result.dependencies })
                  : undefined,
              );
            },
            onError: (error) => {
              const appError = toAppError(error);
              if (appError.code === "Cancelled") return;
              const page = appError.details;
              toast.error(
                t("content:install.failed", { name: hit.title }),
                errorMessage(error),
                appError.code === "DistributionBlocked" && page !== null
                  ? {
                      label: t("content:results.onWebsite"),
                      onClick: () => void commands.openUrl(page),
                    }
                  : undefined,
              );
            },
          },
        );
      }}
    />
  );
}

export function ContentCard({ hit }: { hit: ContentHit }) {
  const { t, i18n } = useTranslation("content");
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <li className="relative flex items-center gap-4 rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20">
      <div className="absolute top-3 right-3 flex items-center gap-0.5 font-minecraft text-xs text-white/50">
        <Icon icon="solar:download-minimalistic-bold" className="h-3 w-3" aria-hidden="true" />
        <span aria-hidden="true">{formatNumber(hit.downloads, i18n.language)}</span>
        <span className="sr-only">
          {t("results.downloads", { value: formatNumber(hit.downloads, i18n.language) })}
        </span>
      </div>

      <div
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border"
        style={{ borderColor: `${accent}30`, backgroundColor: `${accent}10` }}
      >
        {hit.icon_url === null ? (
          <div className="flex h-full w-full items-center justify-center bg-gray-700/50">
            <span className="text-xl text-gray-500">?</span>
          </div>
        ) : (
          <img
            src={hit.icon_url}
            alt=""
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-row items-baseline gap-1.5 pr-28">
          <h3 className="overflow-hidden font-minecraft text-lg text-ellipsis whitespace-nowrap text-white normal-case">
            {hit.title}
          </h3>
          <span className="min-w-0 shrink truncate font-minecraft text-xs text-gray-400">
            {t("results.by", { author: hit.author })}
          </span>
        </div>
        <p className="mb-2 line-clamp-2 min-h-[2rem] font-minecraft text-xs leading-tight text-gray-300">
          {hit.description}
        </p>
        <div className="flex items-center gap-1 font-minecraft text-sm">
          {hit.categories.slice(0, MAX_CHIPS).map((category) => (
            <TagBadge key={category}>{category.replace(/-/g, " ")}</TagBadge>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1 self-end">
        <InstallButton hit={hit} />
        <ActionButton
          icon="solar:square-arrow-right-up-bold"
          variant="icon-only"
          size="sm"
          tooltip={t(hit.provider === "curseforge" ? "results.openCurseforge" : "results.open")}
          onClick={() => void commands.openUrl(hit.page_url)}
        />
      </div>
    </li>
  );
}
