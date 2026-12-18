/*
 * Greeting over the whole window while no account is linked: on the left Nyron's retro grid with
 * the slogan and what the launcher offers, on the right the sign-in and the way to go on without
 * an account.
 */
import { type CSSProperties, type MouseEvent, useRef } from "react";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { RetroGrid } from "@/components/background/RetroGrid";
import { WindowControls } from "@/components/layout/WindowControls";
import { Icon } from "@/components/ui/Icon";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAccounts } from "@/features/accounts/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";

import { useWelcomeStore } from "./welcome-store";

const OFFERS = [
  { key: "mods", icon: "solar:widget-add-bold" },
  { key: "versions", icon: "solar:layers-bold" },
  { key: "profiles", icon: "solar:user-id-bold" },
  { key: "openSource", icon: "solar:code-square-bold" },
] as const;

/** Window background behind both halves. */
const NIGHT = "#08060d";

const STYLES = `
@keyframes welcome-rise {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: none; }
}
@keyframes welcome-drift {
  0%, 100% { transform: scale(1.04) translate3d(0, 0, 0); }
  50%      { transform: scale(1.08) translate3d(-1.2%, -0.8%, 0); }
}
@keyframes welcome-sweep {
  from { transform: translateX(0); }
  to   { transform: translateX(420%); }
}
.welcome-screen .welcome-round.welcome-round { border-radius: 14px !important; }
.welcome-cta {
  background-color: var(--accent-a33);
  border-color: var(--accent-a80);
  box-shadow: 0 4px 14px -6px var(--accent-a80), inset 0 1px 0 var(--accent-a33);
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 220ms ease,
    transform 160ms cubic-bezier(0.22,1,0.36,1);
}
.welcome-cta:enabled:hover {
  background-color: var(--accent-a59);
  border-color: var(--accent);
  box-shadow: 0 10px 30px -8px var(--accent-ab3), inset 0 1px 0 var(--accent-a66);
  transform: translateY(-2px);
}
.welcome-cta:enabled:hover:active { transform: translateY(1px); }
.welcome-cta .welcome-shine { display: none; }
.welcome-cta:enabled:hover .welcome-shine { display: block; animation: welcome-sweep 650ms ease-out; }
`;

/** Entrance of one element; without motion the element simply stands there. */
type Entrance = (delayMs: number) => CSSProperties;

function useEntrance(): Entrance {
  const moving = useUiStore((ui) => ui.motion) !== "off";
  return (delayMs) =>
    moving
      ? {
          animation: `welcome-rise 550ms cubic-bezier(0.22,1,0.36,1) ${String(delayMs)}ms backwards`,
        }
      : {};
}

/**
 * Stays above the app until the user signs in or goes on without an account. Not shown while the
 * build has no accounts at all.
 */
export function WelcomeScreen() {
  const dismissed = useWelcomeStore((welcome) => welcome.dismissed);
  const loginOpen = useUiStore((ui) => ui.loginOpen);
  const accounts = useAccounts().data?.accounts ?? [];
  const hidden =
    dismissed || loginOpen || accounts.length > 0 || featureVisibility("accounts") === "hidden";
  return hidden ? null : <Welcome />;
}

function Welcome() {
  const full = useUiStore((ui) => ui.motion) === "full";
  const root = useRef<HTMLDivElement>(null);
  // Pointer position goes into CSS variables, so moving the mouse never re-renders.
  const follow = (event: MouseEvent) => {
    const element = root.current;
    if (element === null || !full) return;
    element.style.setProperty("--px", String((event.clientX / window.innerWidth - 0.5) * 2));
    element.style.setProperty("--py", String((event.clientY / window.innerHeight - 0.5) * 2));
  };
  return (
    <div
      ref={root}
      onMouseMove={follow}
      style={{ ["--px" as string]: 0, ["--py" as string]: 0 }}
      className="welcome-screen fixed inset-0 z-[900] flex bg-[#08060d] select-none"
    >
      <style>{STYLES}</style>
      <div
        data-tauri-drag-region
        className="absolute inset-x-0 top-0 z-30 flex h-10 items-center justify-end gap-3 px-4"
      >
        <WindowControls />
      </div>
      <Showcase />
      <SignInPanel />
    </div>
  );
}

function Showcase() {
  const { t } = useTranslation(["common"]);
  const enter = useEntrance();
  const drifting = useUiStore((ui) => ui.motion) !== "off";
  return (
    <div className="relative hidden min-w-0 flex-1 flex-col justify-between overflow-hidden p-12 md:flex">
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden"
        style={{
          transform: "translate3d(calc(var(--px) * 20px), calc(var(--py) * 15px), 0)",
          transition: "transform 140ms ease-out",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.55]"
          style={{ animation: drifting ? "welcome-drift 18s ease-in-out infinite" : "none" }}
        >
          <RetroGrid />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(85% 65% at 14% 86%, var(--accent-a5c) 0%, transparent 62%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${NIGHT}cc 0%, transparent 28%, ${NIGHT} 100%),linear-gradient(90deg, transparent 55%, ${NIGHT} 100%)`,
        }}
      />
      <div className="relative z-10" style={enter(60)}>
        <span className="text-shadow font-smallcaps text-3xl font-bold tracking-wider text-white">
          {t("common:app.name")}
        </span>
      </div>
      <div className="relative z-10">
        <h1
          style={enter(140)}
          className="max-w-[16ch] font-smallcaps text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.95] text-white"
        >
          {t("common:welcome.hero.line1")}
          <br />
          <span style={{ color: "var(--accent)" }}>{t("common:welcome.hero.line2")}</span>
        </h1>
        <div className="mt-9 flex max-w-[30rem] flex-wrap gap-2.5">
          {OFFERS.map(({ key, icon }, index) => (
            <div
              key={key}
              style={enter(240 + index * 70)}
              className="welcome-round flex items-center gap-2.5 border border-white/10 bg-white/[0.04] py-2 pr-4 pl-2.5 backdrop-blur-sm"
            >
              <span
                className="welcome-round flex h-8 w-8 shrink-0 items-center justify-center"
                style={{ backgroundColor: "var(--accent-a26)" }}
              >
                <Icon
                  icon={icon}
                  className="h-[18px] w-[18px]"
                  style={{ color: "var(--accent)" }}
                />
              </span>
              <span className="font-minecraft text-xs whitespace-nowrap text-white/75">
                {t(`common:welcome.highlight.${key}`)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SignInPanel() {
  const { t } = useTranslation(["common"]);
  const enter = useEntrance();
  const dismiss = useWelcomeStore((welcome) => welcome.dismiss);
  const openLogin = useUiStore((ui) => ui.setLoginOpen);
  const label = t("common:welcome.panel.cta");
  return (
    <div
      style={{ boxShadow: "-24px 0 60px -30px rgba(0,0,0,0.9)" }}
      className="relative flex w-full shrink-0 flex-col justify-center border-l border-white/[0.07] bg-[#0b0812] px-10 py-12 md:w-[clamp(24rem,34%,30rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(120% 55% at 50% 0%, var(--accent-a1a) 0%, transparent 60%)",
        }}
      />
      <div className="relative flex flex-col items-center text-center">
        <img
          src={logo}
          alt=""
          draggable={false}
          style={enter(80)}
          className="mb-6 h-16 w-16 drop-shadow-[0_0_28px_rgba(255,255,255,0.18)]"
        />
        <h2 style={enter(160)} className="font-smallcaps text-4xl text-white">
          {t("common:welcome.panel.title")}
        </h2>
        <p style={enter(220)} className="mt-3 font-minecraft text-sm leading-relaxed text-white/55">
          {t("common:welcome.panel.subtitle")}
        </p>
        <div style={enter(300)} className="mt-9 w-full">
          {isFeatureEnabled("accounts") ? (
            <SignInButton
              label={label}
              onClick={() => {
                openLogin(true);
              }}
            />
          ) : (
            <Tooltip content={t("common:feature.unavailable", { phase: featurePhase("accounts") })}>
              <span tabIndex={0} className="block cursor-not-allowed">
                <SignInButton label={label} disabled />
              </span>
            </Tooltip>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="welcome-round mt-3 w-full py-2.5 font-minecraft text-xs text-white/40 transition-colors hover:bg-white/5 hover:text-white/75"
          >
            {t("common:welcome.panel.skip")}
          </button>
        </div>
        <p
          style={enter(380)}
          className="mt-8 w-full border-t border-white/[0.07] pt-5 font-minecraft text-[11px] leading-relaxed text-white/30"
        >
          {t("common:welcome.panel.footnote")}
          <span className="mt-2 block text-[10px] text-white/25">{t("common:disclaimer")}</span>
        </p>
      </div>
    </div>
  );
}

/** The one big action of the screen; on hover it lifts, glows and a shine runs across it. */
function SignInButton({
  label,
  disabled = false,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="welcome-round welcome-cta relative h-[58px] w-full overflow-hidden border font-smallcaps text-base tracking-wide text-white disabled:pointer-events-none disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className="welcome-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
        style={{
          background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent)",
        }}
      />
      <span className="relative flex items-center justify-center gap-3">
        <Icon icon="solar:login-3-bold" className="h-5 w-5" />
        {label}
      </span>
    </button>
  );
}
