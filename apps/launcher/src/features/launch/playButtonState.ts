/**
 * State machine of the play button (PROJECT_BRIEF 9.4). Pure function so every state is
 * unit-tested; the inputs are filled by real data as the phases land (accounts: 1, profiles,
 * tasks and instances: 2).
 */

export interface PlayButtonProfile {
  name: string;
  version: string;
  installed: boolean;
}

export interface PlayButtonInput {
  signedIn: boolean;
  profile: PlayButtonProfile | null;
  /** Progress 0…1 of a running install task for the profile. */
  installProgress: number | null;
  instance: { status: "launching" } | { status: "running"; startedAt: number } | null;
  /** i18n key of the last launch error, if any. */
  errorKey: string | null;
}

export type PlayButtonState =
  | { kind: "sign_in" }
  | { kind: "create_profile" }
  | { kind: "play"; profile: PlayButtonProfile }
  | { kind: "preparing"; percent: number }
  | { kind: "launching" }
  | { kind: "running"; startedAt: number }
  | { kind: "error"; errorKey: string };

export function derivePlayButtonState(input: PlayButtonInput): PlayButtonState {
  if (!input.signedIn) return { kind: "sign_in" };
  if (input.profile === null) return { kind: "create_profile" };
  if (input.instance?.status === "running")
    return { kind: "running", startedAt: input.instance.startedAt };
  if (input.instance?.status === "launching") return { kind: "launching" };
  if (input.installProgress !== null) {
    const percent = Math.round(Math.min(1, Math.max(0, input.installProgress)) * 100);
    return { kind: "preparing", percent };
  }
  if (input.errorKey !== null) return { kind: "error", errorKey: input.errorKey };
  return { kind: "play", profile: input.profile };
}

/** Whether the main action is clickable in this state. */
export function isPlayButtonActionable(state: PlayButtonState): boolean {
  return state.kind !== "launching" && state.kind !== "preparing" && state.kind !== "running";
}
