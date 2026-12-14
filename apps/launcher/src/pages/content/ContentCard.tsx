import { Clock, Download, ExternalLink, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import type { ContentHit } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { formatCompact, formatRelativeTime } from "@/lib/format";

/** Modrinth category slug → readable label ("game-mechanics" → "Game mechanics"). */
export function categoryLabel(slug: string): string {
  const text = slug.replace(/[-_]/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const MAX_CHIPS = 4;

/** One search result: icon, text, real stats, install (Phase 4) and "view on Modrinth". */
export function ContentCard({ hit }: { hit: ContentHit }) {
  const { t, i18n } = useTranslation("content");
  const lang = i18n.language;
  return (
    <li className="group flex gap-4 rounded-sm border border-border bg-linear-to-r from-bg-2 to-bg-1 p-3 shadow-[inset_0_1px_0_var(--nyr-highlight)] transition-colors duration-(--nyr-dur-hover) hover:border-border-strong">
      {hit.icon_url === null ? (
        <span className="size-16 shrink-0 rounded-sm bg-bg-3" />
      ) : (
        <img
          src={hit.icon_url}
          alt=""
          loading="lazy"
          draggable={false}
          className="size-16 shrink-0 rounded-sm bg-bg-3 object-cover"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="truncate font-display text-[16px] text-text-1">{hit.title}</h3>
          <span className="shrink-0 truncate text-small text-text-3">
            {t("results.by", { author: hit.author })}
          </span>
        </div>
        <p className="line-clamp-2 text-body text-text-2">{hit.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          {hit.newest_game_version !== null && (
            <span className="rounded-sm border border-primary/40 bg-primary-soft px-1.5 py-0.5 font-mono text-[11px] text-text-1">
              {t("results.upTo", { version: hit.newest_game_version })}
            </span>
          )}
          {hit.categories.slice(0, MAX_CHIPS).map((category) => (
            <span
              key={category}
              className="rounded-sm border border-border bg-bg-3/60 px-1.5 py-0.5 text-[11px] text-text-2"
            >
              {categoryLabel(category)}
            </span>
          ))}
        </div>
      </div>
      <div className="flex w-44 shrink-0 flex-col justify-between gap-2">
        <dl className="flex flex-col gap-1 text-small">
          <div className="flex items-center gap-2 text-text-2">
            <Download size={13} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
            <dt className="sr-only">Downloads</dt>
            <dd>{t("results.downloads", { value: formatCompact(hit.downloads, lang) })}</dd>
          </div>
          <div className="flex items-center gap-2 text-text-2">
            <Heart size={13} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
            <dt className="sr-only">Follows</dt>
            <dd>{t("results.follows", { value: formatCompact(hit.follows, lang) })}</dd>
          </div>
          <div className="flex items-center gap-2 text-text-3">
            <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
            <dt className="sr-only">Updated</dt>
            <dd className="truncate">
              {t("results.updated", { when: formatRelativeTime(new Date(hit.updated), lang) })}
            </dd>
          </div>
        </dl>
        <div className="flex items-center gap-1.5">
          <Gated feature="content">
            <Button variant="primary" size="sm" className="flex-1">
              {t("results.install")}
            </Button>
          </Gated>
          <IconButton
            label={t("results.open")}
            icon={<ExternalLink size={15} strokeWidth={1.75} />}
            className="size-8"
            onClick={() => void commands.openUrl(hit.page_url)}
          />
        </div>
      </div>
    </li>
  );
}
