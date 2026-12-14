import { useTranslation } from "react-i18next";

import { SplitButton } from "@/components/ui/SplitButton";
import { useUiStore } from "@/features/ui/ui-store";
import { featureVisibility } from "@/lib/features";

import {
  derivePlayButtonState,
  isPlayButtonActionable,
  type PlayButtonState,
} from "./playButtonState";

function labelKey(state: PlayButtonState) {
  switch (state.kind) {
    case "sign_in":
      return "button.signIn" as const;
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

/**
 * Hero play button. Phase 0 has no accounts, profiles or instances yet, so the inputs are the
 * honest first-start state (signed out); later phases feed real data into the state machine.
 */
export function PlayButton() {
  const { t } = useTranslation("play");
  const setLoginOpen = useUiStore((s) => s.setLoginOpen);
  const state = derivePlayButtonState({
    signedIn: false,
    profile: null,
    installProgress: null,
    instance: null,
    errorKey: null,
  });

  // Signing in is the only possible action in phase 0; it is hidden in release builds.
  if (state.kind === "sign_in" && featureVisibility("accounts") === "hidden") return null;

  return (
    <SplitButton
      size="hero"
      label={t(labelKey(state), { percent: state.kind === "preparing" ? state.percent : 0 })}
      disabled={!isPlayButtonActionable(state)}
      loading={state.kind === "launching"}
      onClick={() => {
        if (state.kind === "sign_in") setLoginOpen(true);
      }}
    />
  );
}
