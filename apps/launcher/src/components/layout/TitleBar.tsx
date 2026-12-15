/*
 * Header bar: history arrows, wordmark + version, header buttons and window controls.
 * Adapted from the NoRisk Client launcher (src/components/layout/AppLayout.tsx `HeaderBar`,
 * src/components/header/UserProfileBar.tsx, src/components/ui/NavigationHistory.tsx,
 * src/components/account/CurrentAccountDisplay.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Only features Nyron really has are
 * shown; friends, socials and the server statistic are left out.
 */
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Popover } from "@/components/ui/Popover";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAppVersion } from "@/features/app/queries";
import { useThemeStore } from "@/features/theme/theme-store";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";
import { hexToRgb } from "@/lib/color";
import { featurePhase, featureVisibility } from "@/lib/features";
import { EASE_POWER3_OUT, playEntrance } from "@/lib/motion";

import { WindowControls } from "./WindowControls";

function HistoryButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: string;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded duration-150 focus:ring-0 focus:outline-none",
        disabled
          ? "cursor-not-allowed opacity-30"
          : "text-white hover:bg-white/5 hover:text-white active:bg-transparent",
      )}
    >
      <Icon icon={icon} className="h-4 w-4 text-current" />
    </button>
  );
}

const HEADER_ICON = "relative p-2 text-white/70 hover:text-white transition-colors cursor-pointer";

function AccountButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor);
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      className="relative flex h-10 cursor-pointer items-center gap-3 overflow-hidden rounded-md border border-b-2 px-4 py-1 font-smallcaps tracking-wider text-white backdrop-blur-md transition-all duration-200 text-shadow-sm hover:brightness-110 active:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
      style={{
        backgroundColor: `${accent.value}30`,
        borderColor: `${accent.value}80`,
        borderBottomColor: hovered ? accent.hoverValue : accent.value,
        filter: hovered ? "brightness(1.1)" : "brightness(1)",
      }}
    >
      <span
        className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-sm border-2"
        style={{ borderColor: `${accent.value}60`, backgroundColor: `${accent.value}20` }}
      >
        <span className="font-smallcaps text-xs text-white">+</span>
      </span>
      <span className="flex min-w-0 items-center gap-1">
        <span className="font-smallcaps text-sm text-white">{t("titlebar.addAccount")}</span>
      </span>
      <Icon icon="solar:alt-arrow-down-bold" className="ml-1 h-4 w-4 shrink-0 text-white/90" />
    </button>
  );
}

function Gated({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Tooltip content={t("feature.unavailable", { phase: featurePhase("accounts") })}>
      <span>{children}</span>
    </Tooltip>
  );
}

export interface TitleBarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

export function TitleBar({ canGoBack, canGoForward, onBack, onForward }: TitleBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: version } = useAppVersion();
  const accent = useThemeStore((state) => state.accentColor.value);
  const setLoginOpen = useUiStore((state) => state.setLoginOpen);
  const accounts = featureVisibility("accounts");
  const barRef = useRef<HTMLDivElement>(null);
  const { r, g, b } = hexToRgb(accent);

  useEffect(() => {
    playEntrance(
      barRef.current,
      [
        { opacity: 0, transform: "translateY(-10px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 500, easing: EASE_POWER3_OUT },
    );
  }, []);

  const account = (
    <AccountButton
      disabled={accounts !== "enabled"}
      onClick={() => {
        setLoginOpen(true);
      }}
    />
  );

  return (
    <header
      data-tauri-drag-region
      className="z-10 flex h-20 shrink-0 items-center justify-between border-b-2 px-8 backdrop-blur-lg"
      style={{
        borderColor: `${accent}40`,
        backgroundColor: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.01)`,
      }}
    >
      <div className="flex items-center gap-4" data-tauri-drag-region>
        <div className="flex items-center gap-1">
          <HistoryButton
            icon="solar:arrow-left-bold"
            label={t("actions.back")}
            disabled={!canGoBack}
            onClick={onBack}
          />
          <HistoryButton
            icon="solar:arrow-right-bold"
            label={t("actions.forward")}
            disabled={!canGoForward}
            onClick={onForward}
          />
        </div>

        <div className="flex flex-col items-start" data-tauri-drag-region>
          <h1
            className="font-smallcaps text-2xl font-bold tracking-wider text-shadow"
            data-tauri-drag-region
          >
            {t("app.name")}
          </h1>
          <div className="relative inline-flex h-3 min-w-[3.5rem] items-center">
            <span className="flex items-center font-minecraft text-[8px] leading-none font-normal whitespace-nowrap text-white/70">
              {version !== undefined ? t("app.versionShort", { version }) : "v?.?.?"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div ref={barRef} className="relative flex items-center gap-2">
          <button
            type="button"
            className={HEADER_ICON}
            aria-label={t("titlebar.screenshots")}
            title={t("titlebar.screenshots")}
            onClick={() => void navigate(ROUTES.screenshots)}
          >
            <Icon icon="solar:camera-bold" className="h-5 w-5" />
          </button>

          <Popover
            title={t("notifications.title")}
            trigger={
              <button
                type="button"
                className={HEADER_ICON}
                aria-label={t("titlebar.notifications")}
              >
                <Icon icon="solar:bell-bold" className="h-5 w-5" />
              </button>
            }
          >
            <EmptyState compact title={t("notifications.empty")} />
          </Popover>

          <Popover
            title={t("instances.title")}
            trigger={
              <Button
                variant="flat"
                size="sm"
                className="h-10"
                icon={<Icon icon="solar:monitor-bold" className="h-4 w-4" />}
              >
                {t("titlebar.instancesNone")}
              </Button>
            }
          >
            <EmptyState
              compact
              title={t("titlebar.instancesNone")}
              description={t("instances.empty")}
            />
          </Popover>

          {accounts !== "hidden" && (accounts === "enabled" ? account : <Gated>{account}</Gated>)}
        </div>

        <WindowControls className="ml-4" />
      </div>
    </header>
  );
}
