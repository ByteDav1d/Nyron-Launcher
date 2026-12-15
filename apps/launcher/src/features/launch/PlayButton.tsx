/*
 * Hero launch control: raised split button with the action and the selected profile below it,
 * plus an arrow segment that opens the profile choice.
 * Adapted from the NoRisk Client launcher (src/components/launcher/MainLaunchButton.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 * Accounts arrive in phase 1, so the honest state today is "signed out".
 */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { Tooltip } from "@/components/ui/Tooltip";
import { ProfileSwitcher } from "@/features/profiles/ProfileSwitcher";
import { useSelectedProfile } from "@/features/profiles/useSelectedProfile";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility } from "@/lib/features";

import {
  derivePlayButtonState,
  isPlayButtonActionable,
  type PlayButtonState,
} from "./playButtonState";

function labelKey(state: PlayButtonState) {
  switch (state.kind) {
    case "sign_in":
      return "button.signInShort" as const;
    case "create_profile":
      return "button.createProfile" as const;
    case "play":
      return "button.play" as const;
    case "preparing":
      return "button.preparing" as const;
    case "launching":
      return "button.launching" as const;
    case "running":
      return "button.running" as const;
    case "error":
      return "button.retry" as const;
  }
}

/** Tooltip "not available yet (phase 1)" around the disabled control. */
function MaybeUnavailable({
  unavailable,
  children,
}: {
  unavailable: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  if (!unavailable) return children;
  return (
    <Tooltip content={t("feature.unavailable", { phase: featurePhase("accounts") })}>
      <span tabIndex={0} className="flex flex-1 cursor-not-allowed">
        {children}
      </span>
    </Tooltip>
  );
}

export function PlayButton() {
  const { t } = useTranslation("play");
  const setLoginOpen = useUiStore((s) => s.setLoginOpen);
  const selected = useSelectedProfile();
  const state = derivePlayButtonState({
    signedIn: false,
    profile: null,
    installProgress: null,
    instance: null,
    errorKey: null,
  });

  // Before phase 1 release builds cannot sign in: the control stays visible but disabled.
  const signInUnavailable = state.kind === "sign_in" && featureVisibility("accounts") === "hidden";
  const actionable = isPlayButtonActionable(state) && !signInUnavailable;
  const detail =
    selected?.name ?? (state.kind === "sign_in" ? t("detail.signIn") : t("detail.noProfile"));
  const destructive = state.kind === "running";

  return (
    <div className="relative flex flex-col justify-center" style={{ maxWidth: 400 }}>
      <div className="flex flex-col gap-3">
        <div className="launch-split relative flex items-center">
          <MaybeUnavailable unavailable={signInUnavailable}>
            <Button
              variant="3d"
              tone={destructive ? "danger" : "accent"}
              size="xl"
              disabled={!actionable}
              aria-label={state.kind === "sign_in" ? t("button.signIn") : undefined}
              onClick={() => {
                if (state.kind === "sign_in") setLoginOpen(true);
              }}
              className="w-80 flex-1"
              heightClassName="h-20"
              contentClassName="min-w-0 max-w-full"
            >
              <div className="flex w-full min-w-0 -translate-y-[5px] flex-col items-center justify-center leading-none">
                <span className="text-center text-3xl">
                  {t(labelKey(state), { percent: state.kind === "preparing" ? state.percent : 0 })}
                </span>
                <span
                  className={cn(
                    "block max-w-full overflow-hidden text-center font-minecraft text-xs tracking-normal text-ellipsis whitespace-nowrap normal-case",
                    state.kind === "error" ? "text-red-400" : "opacity-85",
                  )}
                  title={detail}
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
          </MaybeUnavailable>
          <ProfileSwitcher
            trigger={
              <IconButton
                variant="3d"
                tone={destructive ? "danger" : "accent"}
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
