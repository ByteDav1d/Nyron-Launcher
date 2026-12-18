/*
 * One search result on the mods page: picture, title and author, short description, up to three
 * categories, the download count, and buttons to install it into the target profile or open its
 * page. Installing writes the file that fits the profile, plus required dependencies.
 */
import { useTranslation } from "react-i18next";

import { ActionButton } from "@/components/ui/ActionButton";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast-store";
import { useContentFilters } from "@/features/content/content-store";
import { useContentInstalled, useInstallContent } from "@/features/content/queries";
import { useProfiles } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import { formatNumber } from "@/lib/format";
import type { ContentHit, ContentType, ProfileEntry } from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";

/** Modrinth category slug → readable label ("game-mechanics" → "Game mechanics"). */
export function categoryLabel(slug: string): string {
  const words = slug.replace(/[-_]/g, " ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

const CHIP_LIMIT = 3;

function Chip({ text }: { text: string }) {
  return (
    <span
      style={{ backgroundColor: "var(--accent-a20)", borderColor: "var(--accent-a40)" }}
      className="inline-flex min-h-[12px] items-center rounded-sm border px-1.5 py-0.5 font-minecraft text-[0.75em] text-white"
    >
      {text}
    </span>
  );
}

function OpenPageButton({ url, label }: { url: string; label: string }) {
  return (
    <ActionButton
      icon="solar:square-arrow-right-up-bold"
      variant="icon-only"
      size="sm"
      tooltip={label}
      onClick={() => void commands.openUrl(url)}
    />
  );
}

/** Why the hit cannot go into the target profile right now (undefined: it can). */
function useBlockReason(type: ContentType, target: ProfileEntry | null): string | undefined {
  const { t } = useTranslation(["content", "errors"]);
  if (type === "modpack") return t("content:results.modpackLater");
  if (target === null) return t("content:results.chooseProfile");
  if (type === "mod" && target.loader.kind === "vanilla") return t("errors:NeedsModLoader");
  return undefined;
}

function InstallButton({ hit }: { hit: ContentHit }) {
  const { t } = useTranslation(["content", "errors"]);
  const type = useContentFilters((filters) => filters.contentType);
  const targetId = useContentFilters((filters) => filters.targetProfileId);
  const target = useProfiles().data?.find((profile) => profile.id === targetId) ?? null;
  const present = useContentInstalled(target?.id ?? null).data ?? [];
  const install = useInstallContent();
  const reason = useBlockReason(type, target);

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

  const done = present.some(
    (entry) => entry.provider === hit.provider && entry.project_id === hit.id,
  );
  let caption = t("content:results.install");
  if (done) caption = t("content:results.installed");
  else if (install.isPending) caption = t("content:results.installing");

  const run = (profile: ProfileEntry) => {
    const request = {
      profile_id: profile.id,
      provider: hit.provider,
      project_id: hit.id,
      content_type: type,
      title: hit.title,
      world: null,
    };
    install.mutate(request, {
      onSuccess: ({ dependencies }) => {
        toast.success(
          t("content:install.done", { name: hit.title, profile: profile.name }),
          dependencies > 0 ? t("content:install.dependencies", { count: dependencies }) : undefined,
        );
      },
      onError: (error) => {
        const problem = toAppError(error);
        if (problem.code === "Cancelled") return;
        const page = problem.details;
        const openPage =
          problem.code === "DistributionBlocked" && page !== null
            ? { label: t("content:results.onWebsite"), onClick: () => void commands.openUrl(page) }
            : undefined;
        toast.error(
          t("content:install.failed", { name: hit.title }),
          errorMessage(error),
          openPage,
        );
      },
    });
  };

  return (
    <ActionButton
      label={caption}
      icon={done ? "solar:check-circle-bold" : "solar:download-minimalistic-bold"}
      variant="primary"
      size="sm"
      disabled={reason !== undefined || done || install.isPending}
      tooltip={reason}
      onClick={() => {
        if (target !== null) run(target);
      }}
    />
  );
}

export function ContentCard({ hit }: { hit: ContentHit }) {
  const { t, i18n } = useTranslation("content");
  const downloads = formatNumber(hit.downloads, i18n.language);
  return (
    <li className="relative flex items-center gap-4 rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20">
      <div className="absolute top-3 right-3 flex items-center gap-0.5 font-minecraft text-xs text-white/50">
        <Icon icon="solar:download-minimalistic-bold" aria-hidden="true" className="h-3 w-3" />
        <span aria-hidden="true">{downloads}</span>
        <span className="sr-only">{t("results.downloads", { value: downloads })}</span>
      </div>
      <div
        style={{ borderColor: "var(--accent-a30)", backgroundColor: "var(--accent-a10)" }}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border"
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
          {hit.categories.slice(0, CHIP_LIMIT).map((category) => (
            <Chip key={category} text={category.replace(/-/g, " ")} />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1 self-end">
        <InstallButton hit={hit} />
        <OpenPageButton
          url={hit.page_url}
          label={t(hit.provider === "curseforge" ? "results.openCurseforge" : "results.open")}
        />
      </div>
    </li>
  );
}
