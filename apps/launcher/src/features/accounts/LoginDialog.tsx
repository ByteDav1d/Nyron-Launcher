/*
 * Microsoft sign-in dialog (PROJECT_BRIEF 9.11, 10.1). Primary: sign in in the system browser
 * (auth code + PKCE; the dialog waits with a spinner and can reopen the page). Fallback: a code
 * for another device, with copy button, the link from Microsoft's answer and a countdown. The
 * steps Microsoft → Xbox → Minecraft → Profile stay visible, and every error comes with an
 * explanation and a fitting action.
 */
import { isTauri } from "@tauri-apps/api/core";
import { Fragment, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { toast } from "@/components/ui/toast-store";
import { useAppInfo } from "@/features/app/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";
import type {
  AppError,
  BrowserLoginInfo,
  DeviceCodeInfo,
  LoginStep,
  SignInPageTexts,
} from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";
import { EVENTS, subscribe } from "@/lib/ipc/events";

import { formatCountdown, loginErrorView } from "./login-errors";

const STEPS: readonly LoginStep[] = ["microsoft", "xbox", "minecraft", "profile"];

type Method = "browser" | "code";

type Phase =
  | { kind: "idle" }
  | { kind: "starting"; method: Method }
  | { kind: "browser"; info: BrowserLoginInfo; step: LoginStep }
  | { kind: "code"; code: DeviceCodeInfo; step: LoginStep }
  | { kind: "error"; error: AppError; step: LoginStep | null; method: Method };

/** Current time, ticking once per second while `active`. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      setNow(Date.now());
    };
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [active]);
  return now;
}

function StepList({ current, failed }: { current: LoginStep | null; failed: boolean }) {
  const { t } = useTranslation("auth");
  const currentIndex = current === null ? -1 : STEPS.indexOf(current);
  return (
    <ol
      aria-label={t("stepsLabel")}
      className="mt-6 flex items-center justify-center gap-2 text-white/45"
    >
      {STEPS.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <Fragment key={step}>
            {index > 0 && (
              <Icon icon="solar:alt-arrow-right-bold" aria-hidden="true" width={14} height={14} />
            )}
            <li
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex items-center gap-1.5 text-label",
                done && "text-white/80",
                active && (failed ? "text-red-400" : "text-white"),
              )}
            >
              {done && (
                <Icon icon="solar:check-circle-bold" aria-hidden="true" width={14} height={14} />
              )}
              {active && !failed && <Spinner size={14} />}
              {active && failed && (
                <Icon icon="solar:danger-circle-bold" aria-hidden="true" width={14} height={14} />
              )}
              {t(`steps.${step}`)}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

/** Copies `text` and shows "copied" for two seconds. */
function CopyButton({
  text,
  label,
  copiedLabel,
  className,
}: {
  text: string;
  label: string;
  copiedLabel: string;
  className?: string;
}) {
  const { t } = useTranslation("auth");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copied]);

  return (
    <Button
      tone="neutral"
      size="md"
      className={className}
      aria-label={label}
      onClick={() => {
        void navigator.clipboard.writeText(text).then(
          () => {
            setCopied(true);
          },
          () => {
            toast.error(t("copyFailed"));
          },
        );
      }}
      icon={
        <Icon
          icon={copied ? "solar:check-circle-bold" : "solar:copy-bold"}
          width={18}
          height={18}
        />
      }
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}

/** Shown once Microsoft is done and Xbox, Minecraft and the profile are being checked. */
function Finishing() {
  const { t } = useTranslation("auth");
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-4 text-center">
      <Spinner size={28} />
      <p className="font-minecraft text-sm text-white/80">{t("finishing")}</p>
    </div>
  );
}

function BrowserPanel({
  info,
  step,
  onUseCode,
  onCancel,
}: {
  info: BrowserLoginInfo;
  step: LoginStep;
  /** Switches to the code sign-in (e.g. Microsoft shows an error in the browser). */
  onUseCode: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation("auth");
  if (step !== "microsoft") return <Finishing />;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div role="status" className="flex flex-col items-center gap-3 py-2">
        <Spinner size={28} />
        <p className="font-minecraft text-sm text-white/80">{t("browserWait.waiting")}</p>
      </div>
      <p
        className={cn("text-sm leading-6", info.browser_opened ? "text-white/70" : "text-warning")}
      >
        {info.browser_opened ? t("browserWait.instructions") : t("browserWait.notOpened")}
      </p>
      <div className="flex w-full flex-col gap-2">
        <Button
          size="md"
          className="w-full"
          tone={info.browser_opened ? "neutral" : "accent"}
          icon={<Icon icon="solar:global-bold" width={18} height={18} />}
          onClick={() => {
            void commands.openUrl(info.authorize_url).catch(() => {
              toast.error(t("openFailed"));
            });
          }}
        >
          {t("browserWait.reopen")}
        </Button>
        <CopyButton
          text={info.authorize_url}
          label={t("browserWait.copy")}
          copiedLabel={t("browserWait.copied")}
          className="w-full"
        />
      </div>
      <p className="text-xs leading-5 text-white/55">{t("browserWait.trouble")}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="ghost"
          tone="neutral"
          icon={<Icon icon="solar:smartphone-bold" width={16} height={16} />}
          onClick={onUseCode}
        >
          {t("browserWait.useCode")}
        </Button>
        <Button variant="ghost" tone="neutral" onClick={onCancel}>
          {t("cancel")}
        </Button>
      </div>
    </div>
  );
}

function CodePanel({
  code,
  step,
  now,
  onCancel,
}: {
  code: DeviceCodeInfo;
  step: LoginStep;
  now: number;
  onCancel: () => void;
}) {
  const { t } = useTranslation("auth");
  const remaining = Date.parse(code.expires_at) - now;
  if (step !== "microsoft") return <Finishing />;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="text-sm text-white/70">{t("code.instructions")}</p>
      <div className="flex w-full flex-col items-stretch gap-2">
        <output
          aria-label={t("code.label")}
          className="block rounded-md border-2 border-primary/60 bg-black/30 px-4 py-3 text-center font-minecraft text-3xl tracking-[0.15em] whitespace-nowrap text-white select-all"
        >
          {code.user_code}
        </output>
        <CopyButton text={code.user_code} label={t("code.copy")} copiedLabel={t("code.copied")} />
      </div>
      <Button
        size="md"
        className="w-full"
        icon={<Icon icon="solar:global-bold" width={18} height={18} />}
        onClick={() => {
          void commands.openUrl(code.verification_uri).catch(() => {
            toast.error(t("openFailed"), code.verification_uri);
          });
        }}
      >
        {t("code.open", { url: code.verification_uri.replace(/^https:\/\//, "") })}
      </Button>
      <p role="status" className="flex items-center gap-2 text-xs text-white/60">
        <Spinner size={14} />
        {t("code.waiting", { time: formatCountdown(remaining) })}
      </p>
      <Button variant="ghost" tone="neutral" onClick={onCancel}>
        {t("cancel")}
      </Button>
    </div>
  );
}

function ErrorPanel({
  error,
  onRetry,
  onUseCode,
}: {
  error: AppError;
  onRetry: () => void;
  /** Offered when the browser sign-in failed before Microsoft was done. */
  onUseCode: (() => void) | null;
}) {
  const { t } = useTranslation(["auth", "errors"]);
  const view = loginErrorView(error);
  const message =
    view.messageCode === null ? t(`errors:${error.code}`) : t(`auth:errors.${view.messageCode}`);
  const codeFirst = error.code === "BrowserSignInFailed";
  return (
    <div role="alert" className="flex flex-col items-center gap-4 text-center">
      <Icon icon="solar:danger-triangle-bold" className="text-warning" width={32} height={32} />
      <p className="text-sm leading-6 text-white/85">{message}</p>
      {view.waitSeconds !== null && (
        <p className="text-xs text-white/60">{t("auth:wait", { seconds: view.waitSeconds })}</p>
      )}
      {(error.code === "SignInFailed" || codeFirst) && error.details !== null && (
        <p className="font-mono text-[11px] text-white/45">{error.details}</p>
      )}
      <div className="flex w-full flex-col gap-2">
        {view.link !== null && (
          <Button
            size="md"
            className="w-full"
            icon={<Icon icon="solar:link-bold" width={16} height={16} />}
            onClick={() => {
              const url = view.link?.url;
              if (url !== undefined) void commands.openUrl(url).catch(() => undefined);
            }}
          >
            {t(`auth:links.${view.link.label}`)}
          </Button>
        )}
        {onUseCode !== null && codeFirst && (
          <Button
            size="md"
            className="w-full"
            icon={<Icon icon="solar:smartphone-bold" width={16} height={16} />}
            onClick={onUseCode}
          >
            {t("auth:browserWait.useCode")}
          </Button>
        )}
        {view.canRetry && (
          <Button
            tone={view.link === null && !codeFirst ? "accent" : "neutral"}
            size="md"
            className="w-full"
            icon={<Icon icon="solar:restart-bold" width={16} height={16} />}
            onClick={onRetry}
          >
            {t("auth:retry")}
          </Button>
        )}
        {onUseCode !== null && !codeFirst && (
          <Button
            variant="ghost"
            tone="neutral"
            className="w-full"
            icon={<Icon icon="solar:smartphone-bold" width={16} height={16} />}
            onClick={onUseCode}
          >
            {t("auth:browserWait.useCode")}
          </Button>
        )}
      </div>
    </div>
  );
}

export function LoginDialog() {
  const { t, i18n } = useTranslation(["auth", "common"]);
  const open = useUiStore((state) => state.loginOpen);
  const setOpen = useUiStore((state) => state.setLoginOpen);
  const reauthName = useUiStore((state) => state.loginReauthName);
  const { data: appInfo } = useAppInfo();
  const configured = appInfo?.sign_in_configured !== false;
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const attempt = useRef(0);
  const now = useNow(phase.kind === "code");

  useEffect(() => {
    if (!open || !isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void subscribe(EVENTS.ACCOUNTS_LOGIN_STEP, (step) => {
      setPhase((current) =>
        current.kind === "browser" || current.kind === "code" ? { ...current, step } : current,
      );
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [open]);

  /** Texts of the page the browser shows after the redirect, in the UI language. */
  const pageTexts = (): SignInPageTexts => ({
    lang: i18n.language,
    success_title: t("auth:page.successTitle"),
    success_message: t("auth:page.successMessage"),
    failure_title: t("auth:page.failureTitle"),
    failure_message: t("auth:page.failureMessage"),
  });

  const start = async (method: Method) => {
    attempt.current += 1;
    const mine = attempt.current;
    setPhase({ kind: "starting", method });
    try {
      if (method === "browser") {
        const info = await commands.accountBrowserLoginStart(pageTexts());
        if (mine !== attempt.current) return;
        setPhase({ kind: "browser", info, step: "microsoft" });
      } else {
        const code = await commands.accountLoginStart();
        if (mine !== attempt.current) return;
        setPhase({ kind: "code", code, step: "microsoft" });
      }
      const account = await commands.accountLoginFinish();
      if (mine !== attempt.current) return;
      toast.success(t("auth:success", { name: account.name }));
      setPhase({ kind: "idle" });
      setOpen(false);
    } catch (thrown) {
      if (mine !== attempt.current) return;
      const error = toAppError(thrown);
      setPhase((previous) =>
        error.code === "Cancelled"
          ? { kind: "idle" }
          : {
              kind: "error",
              error,
              step:
                previous.kind === "browser" || previous.kind === "code"
                  ? previous.step
                  : "microsoft",
              method,
            },
      );
    }
  };

  const cancel = () => {
    attempt.current += 1;
    setPhase({ kind: "idle" });
    void commands.accountLoginCancel().catch(() => undefined);
  };

  const running = phase.kind === "starting" || phase.kind === "browser" || phase.kind === "code";

  const onOpenChange = (next: boolean) => {
    if (!next && running) cancel();
    if (!next) setPhase({ kind: "idle" });
    setOpen(next);
  };

  const currentStep =
    phase.kind === "browser" || phase.kind === "code" || phase.kind === "error"
      ? phase.step
      : phase.kind === "starting"
        ? "microsoft"
        : null;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("auth:title")}
      description={
        reauthName !== null
          ? t("auth:reauthDescription", { name: reauthName })
          : t("auth:description")
      }
      header={<img src={logo} alt="" className="size-9" draggable={false} />}
      size="sm"
      footer={<p className="text-[10px] leading-4 text-white/45">{t("common:disclaimer")}</p>}
    >
      {phase.kind === "idle" && (
        <div className="flex flex-col gap-2">
          <Gated feature="browser_sign_in">
            <Button
              size="md"
              className="w-full"
              disabled={!configured}
              icon={<Icon icon="solar:global-bold" width={18} height={18} />}
              onClick={() => void start("browser")}
            >
              {t("auth:browser")}
            </Button>
          </Gated>
          <Button
            tone="neutral"
            className="w-full"
            disabled={!configured}
            icon={<Icon icon="solar:smartphone-bold" width={16} height={16} />}
            onClick={() => void start("code")}
          >
            {t("auth:deviceCode")}
          </Button>
          {!configured && (
            <p role="status" className="mt-1 text-center text-xs leading-5 text-warning">
              {t("auth:errors.NotConfigured")}
            </p>
          )}
        </div>
      )}

      {phase.kind === "starting" && (
        <div role="status" className="flex flex-col items-center gap-3 py-4">
          <Spinner size={28} />
          <p className="font-minecraft text-sm text-white/80">
            {phase.method === "browser" ? t("auth:browserStarting") : t("auth:starting")}
          </p>
        </div>
      )}

      {phase.kind === "browser" && (
        <BrowserPanel
          info={phase.info}
          step={phase.step}
          onUseCode={() => void start("code")}
          onCancel={cancel}
        />
      )}

      {phase.kind === "code" && (
        <CodePanel code={phase.code} step={phase.step} now={now} onCancel={cancel} />
      )}

      {phase.kind === "error" && (
        <ErrorPanel
          error={phase.error}
          onRetry={() => void start(phase.method)}
          onUseCode={
            phase.method === "browser" &&
            phase.step === "microsoft" &&
            phase.error.code !== "NotConfigured"
              ? () => void start("code")
              : null
          }
        />
      )}

      <StepList current={currentStep} failed={phase.kind === "error"} />
    </Modal>
  );
}
