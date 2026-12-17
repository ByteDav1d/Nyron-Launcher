import { useTranslation } from "react-i18next";

import { useActiveAccount } from "@/features/accounts/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { errorMessage } from "@/lib/errors";
import { toAppError } from "@/lib/ipc/commands";

import {
  derivePlayButtonState,
  isPlayButtonActionable,
  type PlayButtonState,
} from "./playButtonState";
import {
  installTaskFor,
  taskFraction,
  useInstallStatus,
  useInstances,
  useLaunchProfile,
  useTasks,
} from "./queries";

export interface ProfilePlayTarget {
  id: string;
  name: string;
  minecraft_version: string;
}

/**
 * Everything a play control needs for one profile: the button state from the real account,
 * install task, instance and last launch error, plus the action itself.
 */
export function useProfilePlay(profile: ProfilePlayTarget | null) {
  const account = useActiveAccount();
  const tasks = useTasks();
  const instances = useInstances();
  const status = useInstallStatus(profile?.id ?? null);
  const launch = useLaunchProfile();
  const profileId = profile?.id ?? null;

  const task = profileId === null ? null : installTaskFor(tasks, profileId);
  const running =
    profileId === null
      ? undefined
      : instances.find((entry) => entry.profile_id === profileId && entry.state === "running");
  const mine = launch.variables === profileId;
  const failure = mine && launch.isError ? toAppError(launch.error) : null;

  const state: PlayButtonState = derivePlayButtonState({
    signedIn: account?.status === "ready",
    profile:
      profile === null
        ? null
        : {
            name: profile.name,
            version: profile.minecraft_version,
            installed: status.data?.installed ?? true,
          },
    installProgress: task === null ? null : taskFraction(task),
    instance:
      running !== undefined
        ? { status: "running", startedAt: Date.parse(running.started_at) }
        : mine && launch.isPending && task === null
          ? { status: "launching" }
          : null,
    errorKey: failure === null || failure.code === "Cancelled" ? null : `errors:${failure.code}`,
  });
  const errorText = state.kind === "error" ? errorMessage(launch.error) : undefined;

  return {
    state,
    /** Translated reason of the last failed start (state `error`). */
    errorText,
    account,
    installed: status.data?.installed ?? null,
    supported: status.data?.supported ?? true,
    running: running ?? null,
    start: () => {
      if (profileId !== null) launch.mutate(profileId);
    },
  };
}

/** A compact play control (profile list, detail page): label, enabled state and action. */
export function usePlayAction(profile: ProfilePlayTarget) {
  const { t } = useTranslation("play");
  const setLoginOpen = useUiStore((s) => s.setLoginOpen);
  const play = useProfilePlay(profile);
  const { state } = play;
  const label =
    state.kind === "preparing"
      ? `${String(state.percent)} %`
      : state.kind === "launching"
        ? t("button.launching")
        : state.kind === "running"
          ? t("button.running")
          : state.kind === "sign_in"
            ? t("button.signInShort")
            : state.kind === "error"
              ? t("button.retry")
              : t("button.play");
  return {
    label,
    tooltip: play.errorText,
    disabled: !isPlayButtonActionable(state),
    onClick: () => {
      if (state.kind === "sign_in") {
        setLoginOpen(true, play.account?.status === "reauth_required" ? play.account.name : null);
      } else {
        play.start();
      }
    },
  };
}
