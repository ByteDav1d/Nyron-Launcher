import { ChevronDown, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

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

/** Tooltip "not available yet (phase 1)" around a disabled control in release builds. */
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
      <span tabIndex={0} className="flex cursor-not-allowed">
        {children}
      </span>
    </Tooltip>
  );
}

/** Shared frame of both segments: glassy purple box with a bright bottom edge. */
const SEGMENT =
  "relative flex h-[76px] items-center justify-center overflow-hidden rounded-sm border border-primary/70 bg-linear-to-b from-sidebar-active/85 to-sidebar/85 text-text-1 shadow-[inset_0_-3px_0_var(--nyr-primary),inset_0_1px_0_var(--nyr-highlight),0_0_28px_var(--nyr-primary-soft)] backdrop-blur-md transition-[border-color,box-shadow,filter] duration-(--nyr-dur-hover) ease-nyr outline-none hover:border-primary hover:brightness-115 hover:shadow-[inset_0_-3px_0_var(--nyr-primary-hover),inset_0_1px_0_var(--nyr-highlight),0_0_36px_var(--nyr-primary-glow)] focus-visible:border-primary disabled:pointer-events-none";

/**
 * Hero launch control (reference layout): a large framed button with the action and the
 * selected profile's version below it, plus an arrow segment that opens the profile choice.
 * Accounts arrive in phase 1, so the honest state today is "signed out".
 */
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

  const detail =
    selected === null
      ? state.kind === "sign_in"
        ? t("detail.signIn")
        : t("detail.noProfile")
      : selected.minecraft_version;
  const actionable = isPlayButtonActionable(state) && !signInUnavailable;

  return (
    <div className="flex items-stretch gap-1">
      <MaybeUnavailable unavailable={signInUnavailable}>
        <button
          type="button"
          aria-label={state.kind === "sign_in" ? t("button.signIn") : undefined}
          disabled={!actionable}
          onClick={() => {
            if (state.kind === "sign_in") setLoginOpen(true);
          }}
          className={cn(SEGMENT, "w-[300px] flex-col gap-1 px-6")}
        >
          <span className="flex items-center gap-2 font-display text-[24px] leading-7 tracking-[0.14em] uppercase">
            {state.kind === "launching" && (
              <LoaderCircle size={20} strokeWidth={2} className="animate-spin-nyr" />
            )}
            {t(labelKey(state), { percent: state.kind === "preparing" ? state.percent : 0 })}
          </span>
          <span className="max-w-full truncate font-mono text-small text-text-2">{detail}</span>
          {state.kind === "preparing" && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-primary-hover"
              style={{ transform: `scaleX(${String(state.percent / 100)})` }}
            />
          )}
        </button>
      </MaybeUnavailable>
      <ProfileSwitcher
        trigger={
          <button
            type="button"
            aria-label={t("button.selectProfile")}
            className={cn(SEGMENT, "w-16 data-[state=open]:border-primary")}
          >
            <ChevronDown size={22} strokeWidth={2.5} />
          </button>
        }
      />
    </div>
  );
}
