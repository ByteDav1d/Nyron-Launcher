/*
 * Title bar: back/forward, name and version on the left; screenshots, notifications, running
 * instances, the account and the window controls on the right. The whole bar drags the window.
 */
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Popover } from "@/components/ui/Popover";
import { AccountMenu } from "@/features/accounts/AccountMenu";
import { useAppVersion } from "@/features/app/queries";
import { InstancesPopover } from "@/features/launch/InstancesPopover";
import { EASE_POWER3_OUT, playEntrance } from "@/lib/motion";

import { WindowControls } from "./WindowControls";

export interface TitleBarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

const BAR = {
  borderColor: "var(--accent-a40)",
  backgroundColor: "rgba(var(--accent-rgb), 0.01)",
} as const;

/** Quiet icon button on the right side of the bar. */
const TOOL = "relative p-2 text-white/70 hover:text-white transition-colors cursor-pointer";

/** The tool group drops in from above when the window opens. */
const DROP_IN: Keyframe[] = [
  { opacity: 0, transform: "translateY(-10px)" },
  { opacity: 1, transform: "translateY(0)" },
];

interface StepProps {
  icon: string;
  label: string;
  enabled: boolean;
  onClick: () => void;
}

/** History arrow; greyed out when there is nowhere to go. */
function Step({ icon, label, enabled, onClick }: StepProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!enabled}
      onClick={onClick}
      className={
        enabled
          ? "flex h-8 w-8 items-center justify-center rounded text-white duration-150 hover:bg-white/5 hover:text-white focus:ring-0 focus:outline-none active:bg-transparent"
          : "flex h-8 w-8 cursor-not-allowed items-center justify-center rounded opacity-30 duration-150 focus:ring-0 focus:outline-none"
      }
    >
      <Icon icon={icon} className="h-4 w-4 text-current" />
    </button>
  );
}

function Wordmark() {
  const { t } = useTranslation();
  const { data: version } = useAppVersion();
  return (
    <div data-tauri-drag-region className="flex flex-col items-start">
      <h1
        data-tauri-drag-region
        className="font-smallcaps text-2xl font-bold tracking-wider text-shadow"
      >
        {t("app.name")}
      </h1>
      <div className="relative inline-flex h-3 min-w-[3.5rem] items-center">
        <span className="flex items-center font-minecraft text-[8px] leading-none font-normal whitespace-nowrap text-white/70">
          {version === undefined ? "v?.?.?" : t("app.versionShort", { version })}
        </span>
      </div>
    </div>
  );
}

function Tools() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const group = useRef<HTMLDivElement>(null);
  useEffect(() => {
    playEntrance(group.current, DROP_IN, { duration: 500, easing: EASE_POWER3_OUT });
  }, []);

  return (
    <div ref={group} className="relative flex items-center gap-2">
      <button
        type="button"
        title={t("titlebar.screenshots")}
        aria-label={t("titlebar.screenshots")}
        onClick={() => void navigate(ROUTES.screenshots)}
        className={TOOL}
      >
        <Icon icon="solar:camera-bold" className="h-5 w-5" />
      </button>
      <Popover
        title={t("notifications.title")}
        trigger={
          <button type="button" aria-label={t("titlebar.notifications")} className={TOOL}>
            <Icon icon="solar:bell-bold" className="h-5 w-5" />
          </button>
        }
      >
        <EmptyState compact title={t("notifications.empty")} />
      </Popover>
      <InstancesPopover />
      <AccountMenu />
    </div>
  );
}

export function TitleBar({ canGoBack, canGoForward, onBack, onForward }: TitleBarProps) {
  const { t } = useTranslation();
  return (
    <header
      data-tauri-drag-region
      style={BAR}
      className="z-10 flex h-20 shrink-0 items-center justify-between border-b-2 px-8 backdrop-blur-lg"
    >
      <div data-tauri-drag-region className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Step
            icon="solar:arrow-left-bold"
            label={t("actions.back")}
            enabled={canGoBack}
            onClick={onBack}
          />
          <Step
            icon="solar:arrow-right-bold"
            label={t("actions.forward")}
            enabled={canGoForward}
            onClick={onForward}
          />
        </div>
        <Wordmark />
      </div>
      <div className="flex items-center gap-4">
        <Tools />
        <WindowControls className="ml-4" />
      </div>
    </header>
  );
}
