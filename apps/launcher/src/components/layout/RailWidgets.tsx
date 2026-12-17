/*
 * "Continue playing" at the bottom of the rail: the most recently played profiles.
 * Adapted from the NoRisk Client launcher (src/components/ads/widgets/RailWidgetSlot.tsx,
 * WidgetParts.tsx, ContinueWidget.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Only real Nyron data is shown.
 */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Icon } from "@/components/ui/Icon";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { useProfiles } from "@/features/profiles/queries";
import { recentlyPlayed } from "@/features/profiles/sorting";
import { useThemeStore } from "@/features/theme/theme-store";

function WidgetMessage({ icon, text }: { icon: string; text?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center font-minecraft text-sm text-white/40">
      <Icon icon={icon} className="h-8 w-8" />
      {text}
    </div>
  );
}

function WidgetRow({
  media,
  title,
  subtitle,
  onClick,
}: {
  media: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-2.5 rounded px-1.5 py-1 text-left transition-colors hover:bg-white/5"
    >
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-sm">
        {media}
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
          <Icon icon="solar:play-bold" className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="min-w-0 flex-1 font-minecraft normal-case">
        <div className="truncate text-sm text-white">{title}</div>
        {subtitle !== undefined && (
          <div className="truncate text-[11px] text-white/40">{subtitle}</div>
        )}
      </div>
    </button>
  );
}

function ContinueList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: profiles } = useProfiles();
  const recent = recentlyPlayed(profiles ?? [], 5);
  if (recent.length === 0) {
    return <WidgetMessage icon="solar:play-bold" text={t("railWidgets.noProfile")} />;
  }
  return (
    <div className="flex flex-col gap-0.5">
      {recent.map((profile) => (
        <WidgetRow
          key={profile.id}
          media={
            <ProfileIcon
              id={profile.id}
              block={profile.icon_block}
              iconPath={profile.icon_path}
              size={32}
              className="h-full w-full border-0"
            />
          }
          title={profile.name}
          subtitle={`${profile.minecraft_version} · ${profile.loader.kind}`}
          onClick={() => void navigate(ROUTES.profileDetail(profile.id))}
        />
      ))}
    </div>
  );
}

export function RailWidgetSlot({ width, height }: { width: number; height: number }) {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <div className="flex shrink-0 flex-col border-t border-white/10 pt-2" style={{ width, height }}>
      <div className="flex h-7 shrink-0 items-center gap-2">
        <Icon icon="solar:play-bold" className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
        <span className="truncate font-smallcaps text-base text-white/70">
          {t("railWidgets.continue")}
        </span>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <ContinueList />
      </div>
    </div>
  );
}
