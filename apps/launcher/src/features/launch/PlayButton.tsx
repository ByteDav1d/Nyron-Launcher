/*
 * Big launch control on the play page: a raised button that names the next step (sign in,
 * create a profile, play, …) with the chosen profile underneath, and an arrow beside it that
 * opens the profile choice.
 */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { Tooltip } from "@/components/ui/Tooltip";
import { useProfileUi } from "@/features/profiles/profile-store";
import { ProfileSwitcher } from "@/features/profiles/ProfileSwitcher";
import { useSelectedProfile } from "@/features/profiles/useSelectedProfile";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";
import { type FeatureKey, featurePhase, featureVisibility } from "@/lib/features";

import { isPlayButtonActionable, type PlayButtonState } from "./playButtonState";
import { useProfilePlay } from "./useProfilePlay";

const CAPTION = {
  sign_in: "button.signInShort",
  create_profile: "button.createProfile",
  play: "button.play",
  preparing: "button.preparing",
  launching: "button.launching",
  running: "button.running",
  error: "button.retry",
} as const satisfies Record<PlayButtonState["kind"], string>;

/** Feature that is switched off in this build and blocks the current step, if any. */
function blockedBy(state: PlayButtonState): FeatureKey | null {
  if (state.kind === "sign_in" && featureVisibility("accounts") !== "enabled") return "accounts";
  if (state.kind === "play" && featureVisibility("launch") !== "enabled") return "launch";
  return null;
}

/** Wraps a disabled control in the "not available yet (phase X)" tooltip. */
function Unavailable({ feature, children }: { feature: FeatureKey | null; children: ReactNode }) {
  const { t } = useTranslation();
  if (feature === null) return children;
  return (
    <Tooltip content={t("feature.unavailable", { phase: featurePhase(feature) })}>
      <span tabIndex={0} className="flex flex-1 cursor-not-allowed">
        {children}
      </span>
    </Tooltip>
  );
}

export function PlayButton() {
  const { t } = useTranslation("play");
  const openLogin = useUiStore((ui) => ui.setLoginOpen);
  const openCreate = useProfileUi((ui) => ui.setCreateOpen);
  const profile = useSelectedProfile();
  const { state, account, installed, start, errorText } = useProfilePlay(profile);

  const blocker = blockedBy(state);
  const enabled = blocker === null && isPlayButtonActionable(state);
  const tone = state.kind === "running" ? "danger" : "accent";
  const percent = state.kind === "preparing" ? state.percent : 0;

  let detail: string;
  if (errorText !== undefined) detail = errorText;
  else if (profile !== null)
    detail = t(installed === false ? "subtitle.downloadRequired" : "subtitle.ready", {
      profile: profile.name,
      version: profile.minecraft_version,
    });
  else detail = state.kind === "sign_in" ? t("detail.signIn") : t("detail.noProfile");

  const press = () => {
    switch (state.kind) {
      case "sign_in":
        openLogin(true, account?.status === "reauth_required" ? account.name : null);
        break;
      case "create_profile":
        openCreate(true);
        break;
      case "play":
      case "error":
        start();
        break;
      default:
        break;
    }
  };

  return (
    <div className="relative flex flex-col justify-center" style={{ maxWidth: 400 }}>
      <div className="flex flex-col gap-3">
        <div className="launch-split relative flex items-center">
          <Unavailable feature={blocker}>
            <Button
              variant="3d"
              tone={tone}
              size="xl"
              disabled={!enabled}
              aria-label={state.kind === "sign_in" ? t("button.signIn") : undefined}
              onClick={press}
              className="w-80 flex-1"
              heightClassName="h-20"
              contentClassName="min-w-0 max-w-full"
            >
              <div className="flex w-full min-w-0 -translate-y-[5px] flex-col items-center justify-center leading-none">
                <span className="text-center text-3xl">{t(CAPTION[state.kind], { percent })}</span>
                <span
                  title={detail}
                  className={cn(
                    "block max-w-full overflow-hidden text-center font-minecraft text-xs tracking-normal text-ellipsis whitespace-nowrap normal-case",
                    state.kind === "error" ? "text-red-400" : "opacity-85",
                  )}
                >
                  {detail}
                </span>
              </div>
              {state.kind === "preparing" && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-white/70"
                  style={{ transform: `scaleX(${String(state.percent / 100)})` }}
                />
              )}
            </Button>
          </Unavailable>
          <ProfileSwitcher
            trigger={
              <IconButton
                variant="3d"
                tone={tone}
                size="xl"
                heightClassName="h-20"
                label={t("button.selectProfile")}
                icon={<Icon icon="solar:alt-arrow-down-bold" width={24} height={24} />}
              />
            }
          />
        </div>
      </div>
    </div>
  );
}
