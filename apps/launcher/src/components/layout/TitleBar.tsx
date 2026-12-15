import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  ChevronDown,
  Gamepad2,
  UserRound,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Popover } from "@/components/ui/Popover";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAppVersion } from "@/features/app/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { featurePhase, featureVisibility } from "@/lib/features";

import { ChromeButton } from "./ChromeButton";
import { WindowControls } from "./WindowControls";

/** Account box: avatar placeholder, "sign in" and an arrow (reference: account dropdown). */
function AccountButton({
  disabled = false,
  onClick,
}: {
  disabled?: boolean;
  onClick?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ChromeButton
      className="min-w-44 pl-1.5"
      disabled={disabled}
      onClick={onClick}
      icon={
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-sm bg-bg-3 text-text-3"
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

export interface TitleBarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

/**
 * Custom title bar: navigation arrows, app name with version below, icon actions and boxed
 * buttons (instances, account) – modelled on the reference layout. Empty areas carry
 * `data-tauri-drag-region` (drag + double-click maximise); interactive elements must not.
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
      className="flex h-(--nyr-titlebar-height) shrink-0 items-center gap-2 border-b border-primary/35 bg-bg-1 pl-4"
    >
      <div className="flex items-center gap-0.5">
        <IconButton
          label={t("actions.back")}
          icon={<ArrowLeft size={18} strokeWidth={2} />}
          disabled={!canGoBack}
          onClick={onBack}
        />
        <IconButton
          label={t("actions.forward")}
          icon={<ArrowRight size={18} strokeWidth={2} />}
          disabled={!canGoForward}
          onClick={onForward}
        />
      </div>

      <div data-tauri-drag-region className="ml-3 flex min-w-0 flex-col leading-none">
        <span
          data-tauri-drag-region
          className="truncate font-display text-[20px] leading-6 tracking-wide text-text-1 uppercase"
        >
          {t("app.name")}
        </span>
        {version !== undefined && (
          <span data-tauri-drag-region className="font-mono text-[11px] text-text-3">
            {t("app.versionShort", { version })}
          </span>
        )}
      </div>

      <div data-tauri-drag-region className="h-full flex-1" />

      <div className="flex items-center gap-2">
        <Tooltip content={t("titlebar.screenshots")}>
          <IconButton
            label={t("titlebar.screenshots")}
            icon={<Camera size={19} strokeWidth={2} />}
            onClick={() => void navigate(ROUTES.screenshots)}
          />
        </Tooltip>

        <Popover
          title={t("notifications.title")}
          trigger={
            <IconButton
              label={t("titlebar.notifications")}
              icon={<Bell size={19} strokeWidth={2} />}
            />
          }
        >
          <EmptyState compact title={t("notifications.empty")} />
        </Popover>

        <Popover
          title={t("instances.title")}
          trigger={
            <ChromeButton icon={<Gamepad2 size={16} strokeWidth={2} />} className="ml-1">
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
            <span tabIndex={0} className="flex cursor-not-allowed">
              <AccountButton disabled />
            </span>
          </Tooltip>
        ) : (
          <AccountButton
            onClick={() => {
              setLoginOpen(true);
            }}
          />
        )}
      </div>

      <div className="ml-3 h-full">
        <WindowControls />
      </div>
    </header>
  );
}
