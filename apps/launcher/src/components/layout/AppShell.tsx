import { Outlet } from "react-router";

import { useRouteHandle } from "@/app/route-handle";
import { LoginDialog } from "@/features/accounts/LoginDialog";
import { useGlobalShortcuts } from "@/features/navigation/useGlobalShortcuts";
import { CreateProfileDialog } from "@/features/profiles/CreateProfileDialog";
import { useProfileEvents } from "@/features/profiles/queries";
import { useNavHistory } from "@/features/navigation/useNavHistory";
import { useSettingsEffects } from "@/features/settings/useSettingsEffects";

import { RightPanel } from "./RightPanel";
import { Sidebar } from "./Sidebar";
import { TitleBar } from "./TitleBar";

/** Window frame: sidebar | (title bar / page + right panel). */
export function AppShell() {
  const history = useNavHistory();
  const handle = useRouteHandle();
  useSettingsEffects();
  useProfileEvents();
  useGlobalShortcuts(history.goBack, history.goForward);

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-bg-0">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TitleBar
          canGoBack={history.canGoBack}
          canGoForward={history.canGoForward}
          onBack={history.goBack}
          onForward={history.goForward}
        />
        <div className="flex min-h-0 flex-1">
          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            <Outlet />
          </main>
          {handle.hideAside !== true && <RightPanel top={handle.aside} />}
        </div>
      </div>
      <LoginDialog />
      <CreateProfileDialog />
    </div>
  );
}
