import { Outlet } from "react-router";

import { useRouteHandle } from "@/app/route-handle";
import { Backdrop, PlayBackdrop } from "@/components/background/Backdrop";
import { LoginDialog } from "@/features/accounts/LoginDialog";
import { useGlobalShortcuts } from "@/features/navigation/useGlobalShortcuts";
import { useNavHistory } from "@/features/navigation/useNavHistory";
import { CreateProfileDialog } from "@/features/profiles/CreateProfileDialog";
import { useProfileEvents } from "@/features/profiles/queries";
import { useSettingsEffects } from "@/features/settings/useSettingsEffects";

import { RailLayout } from "./Rail";
import { Sidebar } from "./Sidebar";
import { TitleBar } from "./TitleBar";

/** Four 2 px light edges along the window border (design kit 2). */
function BorderGlow() {
  const horizontal =
    "pointer-events-none absolute inset-x-0 h-0.5 bg-linear-to-r from-transparent via-(--nyr-edge-glow) to-transparent";
  const vertical =
    "pointer-events-none absolute inset-y-0 w-0.5 bg-linear-to-b from-transparent via-(--nyr-edge-glow) to-transparent";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      <div className={`${horizontal} top-0`} />
      <div className={`${horizontal} bottom-0`} />
      <div className={`${vertical} left-0`} />
      <div className={`${vertical} right-0`} />
    </div>
  );
}

/**
 * Window frame (design kit 2/3): accent-tinted surface with a glowing border, sidebar on the
 * left, header on top, page with the rail on the right. The backdrop (effect, own image) lies
 * under everything; the play page adds the retro grid under its content.
 */
export function AppShell() {
  const history = useNavHistory();
  const handle = useRouteHandle();
  const onPlayPage = handle.backdrop === "grid";
  useSettingsEffects();
  useProfileEvents();
  useGlobalShortcuts(history.goBack, history.goForward);

  return (
    <div className="animate-window-in relative flex h-full overflow-hidden border-2 border-primary/20 bg-base bg-(image:--nyr-surface) shadow-frame">
      <Backdrop onPlayPage={onPlayPage} />
      <BorderGlow />
      <Sidebar />
      <div className="z-10 flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TitleBar
          canGoBack={history.canGoBack}
          canGoForward={history.canGoForward}
          onBack={history.goBack}
          onForward={history.goForward}
        />
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {onPlayPage && <PlayBackdrop />}
          <div className="relative z-10 h-full">
            <RailLayout hidden={handle.hideRail === true}>
              <Outlet />
            </RailLayout>
          </div>
        </div>
      </div>
      <LoginDialog />
      <CreateProfileDialog />
    </div>
  );
}
