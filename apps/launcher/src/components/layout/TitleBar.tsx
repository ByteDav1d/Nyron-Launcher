import { ArrowLeft, ArrowRight, Bell, Camera, Gamepad2, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Popover } from "@/components/ui/Popover";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAppVersion } from "@/features/app/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { featureVisibility } from "@/lib/features";

import { WindowControls } from "./WindowControls";

export interface TitleBarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

/**
 * Custom title bar. Empty areas carry `data-tauri-drag-region` (drag + double-click maximise);
 * interactive elements must not, or they would start a drag.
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
      className="flex h-(--nyr-titlebar-height) shrink-0 items-center gap-2 border-b border-border bg-bg-1/95 pl-3"
    >
      <div className="flex items-center gap-1">
        <IconButton
          label={t("actions.back")}
          icon={<ArrowLeft size={18} strokeWidth={1.75} />}
          disabled={!canGoBack}
          onClick={onBack}
        />
        <IconButton
          label={t("actions.forward")}
          icon={<ArrowRight size={18} strokeWidth={1.75} />}
          disabled={!canGoForward}
          onClick={onForward}
        />
      </div>

      <div data-tauri-drag-region className="ml-2 flex min-w-0 items-baseline gap-2">
        <span data-tauri-drag-region className="text-app truncate text-text-1">
          {t("app.name")}
        </span>
        {version !== undefined && (
          <span data-tauri-drag-region className="font-mono text-[11px] text-text-3">
            {t("app.versionShort", { version })}
          </span>
        )}
      </div>

      <div data-tauri-drag-region className="h-full flex-1" />

      <div className="flex items-center gap-1">
        <Tooltip content={t("titlebar.screenshots")}>
          <IconButton
            label={t("titlebar.screenshots")}
            icon={<Camera size={18} strokeWidth={1.75} />}
            onClick={() => void navigate(ROUTES.screenshots)}
          />
        </Tooltip>

        <Popover
          title={t("notifications.title")}
          trigger={
            <IconButton
              label={t("titlebar.notifications")}
              icon={<Bell size={18} strokeWidth={1.75} />}
            />
          }
        >
          <EmptyState compact title={t("notifications.empty")} />
        </Popover>

        <Popover
          title={t("instances.title")}
          trigger={
            <IconButton
              label={t("titlebar.instancesNone")}
              icon={<Gamepad2 size={18} strokeWidth={1.75} />}
            />
          }
        >
          <EmptyState
            compact
            title={t("titlebar.instancesNone")}
            description={t("instances.empty")}
          />
        </Popover>

        {accounts !== "hidden" && (
          <Button
            variant="secondary"
            size="sm"
            className="ml-1"
            icon={<UserRound size={16} strokeWidth={1.75} />}
            onClick={() => {
              setLoginOpen(true);
            }}
          >
            {t("titlebar.signIn")}
          </Button>
        )}
      </div>

      <div className="ml-2 h-full border-l border-border">
        <WindowControls />
      </div>
    </header>
  );
}
