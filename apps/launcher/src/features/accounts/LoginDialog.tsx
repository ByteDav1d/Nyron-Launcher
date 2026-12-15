/*
 * Microsoft sign-in dialog (PROJECT_BRIEF 9.11, 10.1): device code with copy button, link from
 * Microsoft's answer and countdown, the visible steps Microsoft → Xbox → Minecraft → Profile,
 * and every error with an explanation and a fitting action. The browser flow (auth code +
 * PKCE) is still behind the `browser_sign_in` flag.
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
import type { AppError, DeviceCodeInfo, LoginStep } from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";
import { EVENTS, subscribe } from "@/lib/ipc/events";

import { formatCountdown, loginErrorView } from "./login-errors";

const STEPS: readonly LoginStep[] = ["microsoft", "xbox", "minecraft", "profile"];

type Phase =
  | { kind: "idle" }
  | { kind: "starting" }
  | { kind: "waiting"; code: DeviceCodeInfo; step: LoginStep }
  | { kind: "error"; error: AppError; step: LoginStep | null };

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
  const [copied, setCopied] = useState(false);
  const remaining = Date.parse(code.expires_at) - now;
  const waitingForUser = step === "microsoft";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copied]);

  const copy = () => {
    void navigator.clipboard.writeText(code.user_code).then(
      () => {
        setCopied(true);
      },
      () => {
        toast.error(t("copyFailed"));
      },
    );
  };

  if (!waitingForUser) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-4 text-center">
        <Spinner size={28} />
        <p className="font-minecraft text-sm text-white/80">{t("finishing")}</p>
      </div>
    );
  }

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
        <Button
          tone="neutral"
          size="md"
          aria-label={t("code.copy")}
          onClick={copy}
          icon={
            <Icon
              icon={copied ? "solar:check-circle-bold" : "solar:copy-bold"}
              width={18}
              height={18}
            />
          }
        >
          {copied ? t("code.copied") : t("code.copy")}
        </Button>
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

function ErrorPanel({ error, onRetry }: { error: AppError; onRetry: () => void }) {
  const { t } = useTranslation(["auth", "errors"]);
  const view = loginErrorView(error);
  const message =
    view.messageCode === null ? t(`errors:${error.code}`) : t(`auth:errors.${view.messageCode}`);
  return (
    <div role="alert" className="flex flex-col items-center gap-4 text-center">
      <Icon icon="solar:danger-triangle-bold" className="text-warning" width={32} height={32} />
      <p className="text-sm leading-6 text-white/85">{message}</p>
      {view.waitSeconds !== null && (
        <p className="text-xs text-white/60">{t("auth:wait", { seconds: view.waitSeconds })}</p>
      )}
      {error.code === "SignInFailed" && error.details !== null && (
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
        {view.canRetry && (
          <Button
            tone={view.link === null ? "accent" : "neutral"}
            size="md"
            className="w-full"
            icon={<Icon icon="solar:restart-bold" width={16} height={16} />}
            onClick={onRetry}
          >
            {t("auth:retry")}
          </Button>
        )}
      </div>
    </div>
  );
}

export function LoginDialog() {
  const { t } = useTranslation(["auth", "common"]);
  const open = useUiStore((state) => state.loginOpen);
  const setOpen = useUiStore((state) => state.setLoginOpen);
  const reauthName = useUiStore((state) => state.loginReauthName);
  const { data: appInfo } = useAppInfo();
  const configured = appInfo?.sign_in_configured !== false;
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const attempt = useRef(0);
  const now = useNow(phase.kind === "waiting");

  useEffect(() => {
    if (!open || !isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void subscribe(EVENTS.ACCOUNTS_LOGIN_STEP, (step) => {
      setPhase((current) => (current.kind === "waiting" ? { ...current, step } : current));
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [open]);

  const start = async () => {
    attempt.current += 1;
    const mine = attempt.current;
    setPhase({ kind: "starting" });
    try {
      const code = await commands.accountLoginStart();
      if (mine !== attempt.current) return;
      setPhase({ kind: "waiting", code, step: "microsoft" });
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
              step: previous.kind === "waiting" ? previous.step : "microsoft",
            },
      );
    }
  };

  const cancel = () => {
    attempt.current += 1;
    setPhase({ kind: "idle" });
    void commands.accountLoginCancel().catch(() => undefined);
  };

  const onOpenChange = (next: boolean) => {
    if (!next && (phase.kind === "starting" || phase.kind === "waiting")) cancel();
    if (!next) setPhase({ kind: "idle" });
    setOpen(next);
  };

  const currentStep =
    phase.kind === "waiting" || phase.kind === "error"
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
          <Button
            size="md"
            className="w-full"
            disabled={!configured}
            icon={<Icon icon="solar:smartphone-bold" width={18} height={18} />}
            onClick={() => void start()}
          >
            {t("auth:deviceCode")}
          </Button>
          <Gated feature="browser_sign_in">
            <Button
              tone="neutral"
              className="w-full"
              icon={<Icon icon="solar:global-bold" width={16} height={16} />}
            >
              {t("auth:browser")}
            </Button>
          </Gated>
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
          <p className="font-minecraft text-sm text-white/80">{t("auth:starting")}</p>
        </div>
      )}

      {phase.kind === "waiting" && (
        <CodePanel code={phase.code} step={phase.step} now={now} onCancel={cancel} />
      )}

      {phase.kind === "error" && <ErrorPanel error={phase.error} onRetry={() => void start()} />}

      <StepList current={currentStep} failed={phase.kind === "error"} />
    </Modal>
  );
}
