/*
 * Full-screen greeting for a start without a linked account.
 * Adapted from the NoRisk Client launcher (src/components/welcome/WelcomeScreen.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). The reference artwork is replaced by
 * Nyron's own retro grid; the wordmark and texts are Nyron's.
 */
import { useCallback, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { RetroGrid } from "@/components/background/RetroGrid";
import { WindowControls } from "@/components/layout/WindowControls";
import { Icon } from "@/components/ui/Icon";
import { Tooltip } from "@/components/ui/Tooltip";
import { useThemeStore } from "@/features/theme/theme-store";
import { useAccounts } from "@/features/accounts/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";

import { useWelcomeStore } from "./welcome-store";

/** Highlights on the hero half. */
const HIGHLIGHTS = [
  { icon: "solar:widget-add-bold", key: "mods" },
  { icon: "solar:layers-bold", key: "versions" },
  { icon: "solar:user-id-bold", key: "profiles" },
  { icon: "solar:code-square-bold", key: "openSource" },
] as const;

const KEYFRAMES = `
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
`;

/**
 * Shows above the whole app until the user signs in or continues without an account. Hidden
 * while accounts are not part of the build (release before phase 1).
 */
export function WelcomeScreen() {
  const dismissed = useWelcomeStore((state) => state.dismissed);
  const loginOpen = useUiStore((state) => state.loginOpen);
  const { data: accounts } = useAccounts();
  const signedIn = (accounts?.accounts.length ?? 0) > 0;
  if (dismissed || loginOpen || signedIn || featureVisibility("accounts") === "hidden") return null;
  return <WelcomeOverlay />;
}

function WelcomeOverlay() {
  const { t } = useTranslation(["common"]);
  const accent = useThemeStore((state) => state.accentColor.value);
  const motion = useUiStore((state) => state.motion);
  const dismiss = useWelcomeStore((state) => state.dismiss);
  const setLoginOpen = useUiStore((state) => state.setLoginOpen);
  const animate = motion !== "off";

  // Parallax written to CSS custom properties: no re-render on every mouse move.
  const rootRef = useRef<HTMLDivElement>(null);
  const onPointerMove = useCallback(
    (event: MouseEvent) => {
      const element = rootRef.current;
      if (!element || motion !== "full") return;
      element.style.setProperty("--px", String((event.clientX / window.innerWidth - 0.5) * 2));
      element.style.setProperty("--py", String((event.clientY / window.innerHeight - 0.5) * 2));
    },
    [motion],
  );

  // The base style is visible; the keyframes only add the entrance, so a skipped animation
  // never leaves the first screen blank.
  const rise = (delayMs: number): CSSProperties =>
    animate
      ? {
          animation: `welcome-rise 550ms cubic-bezier(0.22,1,0.36,1) ${String(delayMs)}ms backwards`,
        }
      : {};

  const signIn = isFeatureEnabled("accounts");

  return (
    <div
      ref={rootRef}
      onMouseMove={onPointerMove}
      className="welcome-screen fixed inset-0 z-[900] flex bg-[#08060d] select-none"
      style={{ ["--px" as string]: 0, ["--py" as string]: 0 }}
    >
      <style>{KEYFRAMES}</style>

      <div
        data-tauri-drag-region
        className="absolute inset-x-0 top-0 z-30 flex h-10 items-center justify-end gap-3 px-4"
      >
        <WindowControls />
      </div>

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
            style={{ animation: animate ? "welcome-drift 18s ease-in-out infinite" : "none" }}
          >
            <RetroGrid />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(85% 65% at 14% 86%, ${accent}5c 0%, transparent 62%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #08060dcc 0%, transparent 28%, #08060d 100%)," +
              "linear-gradient(90deg, transparent 55%, #08060d 100%)",
          }}
        />

        <div className="relative z-10" style={rise(60)}>
          <span className="text-shadow font-smallcaps text-3xl font-bold tracking-wider text-white">
            {t("common:app.name")}
          </span>
        </div>

        <div className="relative z-10">
          <h1
            className="max-w-[16ch] font-smallcaps text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.95] text-white"
            style={rise(140)}
          >
            {t("common:welcome.hero.line1")}
            <br />
            <span style={{ color: accent }}>{t("common:welcome.hero.line2")}</span>
          </h1>

          <div className="mt-9 flex max-w-[30rem] flex-wrap gap-2.5">
            {HIGHLIGHTS.map((highlight, index) => (
              <div
                key={highlight.key}
                style={rise(240 + index * 70)}
                className="welcome-round flex items-center gap-2.5 border border-white/10 bg-white/[0.04] py-2 pr-4 pl-2.5 backdrop-blur-sm"
              >
                <span
                  className="welcome-round flex h-8 w-8 shrink-0 items-center justify-center"
                  style={{ backgroundColor: `${accent}26` }}
                >
                  <Icon
                    icon={highlight.icon}
                    className="h-[18px] w-[18px]"
                    style={{ color: accent }}
                  />
                </span>
                <span className="font-minecraft text-xs whitespace-nowrap text-white/75">
                  {t(`common:welcome.highlight.${highlight.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className="relative flex w-full shrink-0 flex-col justify-center border-l border-white/[0.07] bg-[#0b0812] px-10 py-12 md:w-[clamp(24rem,34%,30rem)]"
        style={{ boxShadow: "-24px 0 60px -30px rgba(0,0,0,0.9)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(120% 55% at 50% 0%, ${accent}1a 0%, transparent 60%)`,
          }}
        />

        <div className="relative flex flex-col items-center text-center">
          <img
            src={logo}
            alt=""
            draggable={false}
            className="mb-6 h-16 w-16 drop-shadow-[0_0_28px_rgba(255,255,255,0.18)]"
            style={rise(80)}
          />
          <h2 className="font-smallcaps text-4xl text-white" style={rise(160)}>
            {t("common:welcome.panel.title")}
          </h2>
          <p
            className="mt-3 font-minecraft text-sm leading-relaxed text-white/55"
            style={rise(220)}
          >
            {t("common:welcome.panel.subtitle")}
          </p>

          <div className="mt-9 w-full" style={rise(300)}>
            {signIn ? (
              <SignInButton
                accent={accent}
                label={t("common:welcome.panel.cta")}
                onClick={() => {
                  setLoginOpen(true);
                }}
              />
            ) : (
              <Tooltip
                content={t("common:feature.unavailable", { phase: featurePhase("accounts") })}
              >
                <span tabIndex={0} className="block cursor-not-allowed">
                  <SignInButton accent={accent} label={t("common:welcome.panel.cta")} disabled />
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
            className="mt-8 w-full border-t border-white/[0.07] pt-5 font-minecraft text-[11px] leading-relaxed text-white/30"
            style={rise(380)}
          >
            {t("common:welcome.panel.footnote")}
            <span className="mt-2 block text-[10px] text-white/25">{t("common:disclaimer")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

interface SignInButtonProps {
  accent: string;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** The one large action of the screen: lifts, glows and sweeps a highlight on hover. */
function SignInButton({ accent, label, disabled = false, onClick }: SignInButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const active = hovered && !disabled;
  // Keyed so the sweep replays on every hover.
  const [sweepKey, setSweepKey] = useState(0);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => {
        setHovered(true);
        if (!disabled) setSweepKey((key) => key + 1);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onMouseDown={() => {
        setPressed(true);
      }}
      onMouseUp={() => {
        setPressed(false);
      }}
      className="welcome-round relative h-[58px] w-full overflow-hidden border font-smallcaps text-base tracking-wide text-white disabled:pointer-events-none disabled:opacity-60"
      style={{
        backgroundColor: active ? `${accent}59` : `${accent}33`,
        borderColor: active ? accent : `${accent}80`,
        boxShadow: active
          ? `0 10px 30px -8px ${accent}b3, inset 0 1px 0 ${accent}66`
          : `0 4px 14px -6px ${accent}80, inset 0 1px 0 ${accent}33`,
        transform: pressed ? "translateY(1px)" : active ? "translateY(-2px)" : "none",
        transition:
          "background-color 200ms ease, border-color 200ms ease, box-shadow 220ms ease, transform 160ms cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      {active && (
        <span
          key={sweepKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
          style={{
            background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent)",
            animation: "welcome-sweep 650ms ease-out",
          }}
        />
      )}
      <span className="relative flex items-center justify-center gap-3">
        <Icon icon="solar:login-3-bold" className="h-5 w-5" />
        {label}
      </span>
    </button>
  );
}
