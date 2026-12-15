import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { BackgroundGrid } from "@/components/layout/BackgroundGrid";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { useAppVersion } from "@/features/app/queries";
import { findVersion, useMinecraftVersions } from "@/features/game/queries";
import { PlayButton } from "@/features/launch/PlayButton";
import { ProfileSwitcher } from "@/features/profiles/ProfileSwitcher";
import { formatRelativeTime } from "@/lib/format";

import { MinecraftCard, ModrinthCard, SystemCard } from "./PlayCards";

/** A release counts as "new" for this many days. */
const NEW_RELEASE_DAYS = 30;

function StatusItem({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="flex items-center gap-2 text-small tracking-wider whitespace-nowrap uppercase">
      <span className="text-text-3">{label}</span>
      <span className="text-text-1">{value}</span>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
    </div>
  );
}

/** Banner for a Minecraft release from the last 30 days (real manifest data). */
function NewReleaseTag() {
  const { t, i18n } = useTranslation("play");
  const versions = useMinecraftVersions();
  const data = versions.data;
  if (data === undefined) return null;
  const release = findVersion(data, data.latest_release);
  if (release === undefined) return null;
  const released = new Date(release.release_time);
  const ageDays = (data.fetched_at * 1000 - released.getTime()) / 86_400_000;
  if (Number.isNaN(ageDays) || ageDays > NEW_RELEASE_DAYS) return null;
  return (
    <div className="flex items-center gap-2 rounded-sm border border-primary/50 bg-bg-1/80 px-3 py-1.5 shadow-[0_0_18px_var(--nyr-primary-soft)] backdrop-blur-sm">
      <Sparkles size={14} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
      <span className="font-display text-[14px] text-text-1">
        {t("hero.newRelease", { version: release.id })}
      </span>
      <span className="text-small text-text-3">
        {t("hero.released", { when: formatRelativeTime(released, i18n.language) })}
      </span>
    </div>
  );
}

/**
 * Play page: hero with the player model and the text-style play action, below it three real
 * data cards (Minecraft versions, popular modpacks, this PC).
 */
export function PlayPage() {
  const { t } = useTranslation(["play", "common"]);
  const appVersion = useAppVersion();
  const versions = useMinecraftVersions();
  return (
    <div className="animate-fade-in flex min-h-0 flex-1 flex-col overflow-y-auto">
      <section className="relative flex min-h-[420px] flex-1 flex-col overflow-hidden border-b border-border">
        <BackgroundGrid />
        <div className="relative flex items-start justify-between gap-4 px-6 pt-5">
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="" className="size-8" draggable={false} />
            <div className="leading-tight">
              <p className="font-display text-[16px] text-text-1">{t("common:app.name")}</p>
              {appVersion.data !== undefined && (
                <p className="font-mono text-small text-text-3">
                  {t("common:app.versionShort", { version: appVersion.data })}
                </p>
              )}
            </div>
          </div>
          <NewReleaseTag />
        </div>
        <div className="relative flex flex-1 items-center justify-center pb-20">
          <SkinViewer3D
            skinUrl={null}
            width={230}
            height={330}
            label={t("play:modelLabel")}
            className="drop-shadow-[0_0_28px_var(--nyr-primary-soft)]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-6 bg-linear-to-t from-(--nyr-hero-fade) via-(--nyr-hero-fade)/60 to-transparent px-6 pt-16 pb-5">
          <div className="flex flex-col gap-1.5 pb-1.5">
            <StatusItem
              label={t("play:status.account")}
              value={t("play:notSignedIn")}
              dot="bg-text-3"
            />
            {versions.data !== undefined && (
              <StatusItem
                label={t("play:status.minecraft")}
                value={versions.data.latest_release}
                dot={versions.data.stale ? "bg-warning" : "bg-success"}
              />
            )}
          </div>
          <div className="ml-auto flex items-end gap-4">
            <ProfileSwitcher />
            <PlayButton />
          </div>
        </div>
      </section>
      <div className="grid shrink-0 grid-cols-3 gap-3 p-4">
        <MinecraftCard />
        <ModrinthCard />
        <SystemCard />
      </div>
    </div>
  );
}
