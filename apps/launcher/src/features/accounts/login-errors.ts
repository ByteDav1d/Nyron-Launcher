/**
 * What the login dialog shows for each sign-in error (PROJECT_BRIEF 10.1.4): an explanation,
 * an optional link that solves the problem, and whether "try again" makes sense.
 */
import type { AppError, ErrorCode } from "@/lib/ipc/bindings";

/** Errors with their own explanation in the dialog (`auth:errors.<code>`). */
const OWN_MESSAGES = [
  "NotConfigured",
  "NotApproved",
  "SignInDeclined",
  "SignInExpired",
  "SignInTimedOut",
  "BrowserSignInFailed",
  "SignInFailed",
  "ReauthRequired",
  "NotOwned",
  "NoMinecraftProfile",
  "XboxBanned",
  "XboxNoProfile",
  "XboxCountryUnavailable",
  "XboxAgeVerification",
  "XboxChildAccount",
  "RateLimited",
  "Network",
] as const satisfies readonly ErrorCode[];

export type OwnMessageCode = (typeof OWN_MESSAGES)[number];
/** Label keys below `auth:links`. */
export type LinkLabel = "buy" | "createProfile" | "createXboxProfile" | "verifyAge" | "family";

export interface LoginErrorView {
  /** Code with its own text in `auth:errors`; `null` falls back to `errors:<code>`. */
  messageCode: OwnMessageCode | null;
  /** Link that fixes the cause. */
  link: { url: string; label: LinkLabel } | null;
  /** Seconds to wait before trying again (rate limit). */
  waitSeconds: number | null;
  canRetry: boolean;
}

const LINKS: Partial<Record<ErrorCode, LoginErrorView["link"]>> = {
  NotOwned: { url: "https://www.minecraft.net/", label: "buy" },
  NoMinecraftProfile: {
    url: "https://www.minecraft.net/msaprofile/mygames/editprofile",
    label: "createProfile",
  },
  XboxNoProfile: { url: "https://www.xbox.com/live", label: "createXboxProfile" },
  XboxAgeVerification: { url: "https://account.xbox.com/", label: "verifyAge" },
  XboxChildAccount: { url: "https://account.microsoft.com/family", label: "family" },
};

/** Errors that no retry can fix without the user changing something first. */
const FINAL: readonly ErrorCode[] = [
  "NotConfigured",
  "NotApproved",
  "XboxBanned",
  "XboxCountryUnavailable",
];

function ownMessage(code: ErrorCode): OwnMessageCode | null {
  return (OWN_MESSAGES as readonly ErrorCode[]).includes(code) ? (code as OwnMessageCode) : null;
}

export function loginErrorView(error: AppError): LoginErrorView {
  const wait =
    error.code === "RateLimited" && error.details !== null
      ? Number.parseInt(error.details, 10)
      : NaN;
  return {
    messageCode: ownMessage(error.code),
    link: LINKS[error.code] ?? null,
    waitSeconds: Number.isFinite(wait) && wait > 0 ? wait : null,
    canRetry: !FINAL.includes(error.code),
  };
}

/** `m:ss` for the code countdown; never negative. */
export function formatCountdown(milliseconds: number): string {
  const total = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes)}:${String(seconds).padStart(2, "0")}`;
}
