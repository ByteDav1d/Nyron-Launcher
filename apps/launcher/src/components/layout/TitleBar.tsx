import {
  Bell,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  UserRound,
} from "lucide-react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { EmptyState } from "@/components/ui/EmptyState";
import { Popover } from "@/components/ui/Popover";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAppVersion } from "@/features/app/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility } from "@/lib/features";

import { ChromeButton } from "./ChromeButton";
import { WindowControls } from "./WindowControls";

/** Header controls drop in one after another (design kit 5). */
function dropIn(index: number): CSSProperties {
  return { animationDelay: `calc(${String(index)} * var(--nyr-stagger))` };
}

/** Account box: avatar placeholder, "sign in" and an arrow. Full dropdown in UI step 6. */
function AccountButton({
  disabled = false,
  onClick,
  className,
  style,
}: {
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}) {
  const { t } = useTranslation();
  return (
    <ChromeButton
      className={cn("min-w-44 pl-1.5", className)}
      style={style}
      disabled={disabled}
      onClick={onClick}
      icon={
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-sm bg-black/30 text-white/60"
        >
          <UserRound size={17} strokeWidth={2} />
        </span>
      }
    >
      <span className="flex items-center gap-3">
        {t("titlebar.signIn")}
        <ChevronDown size={15} strokeWidth={2.5} aria-hidden="true" />
      </span>
    </ChromeButton>
  );
}

/** Back/forward through the in-app navigation history. */
function HistoryArrows({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
}: Pick<TitleBarProps, "canGoBack" | "canGoForward" | "onBack" | "onForward">) {
  const { t } = useTranslation();
  const arrow =
    "grid size-8 place-items-center rounded-sm text-white/70 transition-[color,transform] duration-(--nyr-dur-hover) ease-nyr outline-none hover:text-white active:translate-y-px focus-visible:outline-2 focus-visible:outline-primary disabled:pointer-events-none disabled:text-white/25";
  return (
    <div className="flex items-center">
      <button
        type="button"
        aria-label={t("actions.back")}
        className={arrow}
        disabled={!canGoBack}
        onClick={onBack}
      >
        <ChevronLeft size={22} strokeWidth={2.5} />
      </button>
      <button
        type="button"
        aria-label={t("actions.forward")}
        className={arrow}
        disabled={!canGoForward}
        onClick={onForward}
      >
        <ChevronRight size={22} strokeWidth={2.5} />
      </button>
    </div>
  );
}

export interface TitleBarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

/**
 * Header (design kit 5): 80 px, faint accent glass, history arrows and the wordmark with the
 * version below on the left; flat 40 px buttons and the window controls on the right.
 * Empty areas carry `data-tauri-drag-region` (drag + double-click maximise); interactive
 * elements must not.
 */
export function TitleBar({ canGoBack, canGoForward, onBack, onForward }: TitleBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: version } = useAppVersion();
  const setLoginOpen = useUiStore((state) => state.setLoginOpen);
  const accounts = featureVisibility("accounts");

  return (
    <header
      data-tauri-drag-region
      className="glass-panel z-10 flex h-(--nyr-titlebar-height) shrink-0 cursor-move items-center justify-between gap-4 border-b-2 border-primary/25 bg-primary/[0.01] px-8"
    >
      <div data-tauri-drag-region className="flex min-w-0 items-center gap-4">
        <div className="cursor-default">
          <HistoryArrows
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={onBack}
            onForward={onForward}
          />
        </div>
        <div data-tauri-drag-region className="flex min-w-0 flex-col items-start gap-1">
          <span
            data-tauri-drag-region
            className="truncate font-display text-2xl leading-7 font-semibold tracking-wider text-white uppercase text-shadow-hard"
          >
            {t("app.name")}
          </span>
          {version !== undefined && (
            <span
              data-tauri-drag-region
              className="font-display text-[9px] leading-none tracking-wide text-white/70"
            >
              {t("app.versionShort", { version })}
            </span>
          )}
        </div>
      </div>

      <div className="flex cursor-default items-center gap-2">
        <Tooltip content={t("titlebar.screenshots")}>
          <ChromeButton
            aria-label={t("titlebar.screenshots")}
            variant="ghost"
            icon={<Camera size={19} strokeWidth={2} />}
            className="animate-drop-in"
            style={dropIn(0)}
            onClick={() => void navigate(ROUTES.screenshots)}
          />
        </Tooltip>

        <Popover
          title={t("notifications.title")}
          trigger={
            <ChromeButton
              aria-label={t("titlebar.notifications")}
              variant="ghost"
              icon={<Bell size={19} strokeWidth={2} />}
              className="animate-drop-in"
              style={dropIn(1)}
            />
          }
        >
          <EmptyState compact title={t("notifications.empty")} />
        </Popover>

        <Popover
          title={t("instances.title")}
          trigger={
            <ChromeButton
              icon={<Gamepad2 size={16} strokeWidth={2} />}
              className="animate-drop-in"
              style={dropIn(2)}
            >
              {t("titlebar.instancesNone")}
            </ChromeButton>
          }
        >
          <EmptyState
            compact
            title={t("titlebar.instancesNone")}
            description={t("instances.empty")}
          />
        </Popover>

        {accounts === "hidden" ? (
          <Tooltip content={t("feature.unavailable", { phase: featurePhase("accounts") })}>
            <span
              tabIndex={0}
              className="animate-drop-in flex cursor-not-allowed"
              style={dropIn(3)}
            >
              <AccountButton disabled />
            </span>
          </Tooltip>
        ) : (
          <AccountButton
            className="animate-drop-in"
            style={dropIn(3)}
            onClick={() => {
              setLoginOpen(true);
            }}
          />
        )}

        <WindowControls className="animate-drop-in ml-4" />
      </div>
    </header>
  );
}
