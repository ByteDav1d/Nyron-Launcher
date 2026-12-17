/*
 * Window frame: accent-tinted surface with glowing edges, sidebar, header, page and rail.
 * Adapted from the NoRisk Client launcher (src/components/layout/AppLayout.tsx and
 * LauncherBackdrop.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 * GSAP entrance replaced by the Web Animations API (same duration and easing).
 */
import { useEffect, useRef } from "react";
import { Outlet } from "react-router";

import { useRouteHandle } from "@/app/route-handle";
import { Backdrop, PlayBackdrop } from "@/components/background/Backdrop";
import { LoginDialog } from "@/features/accounts/LoginDialog";
import { useAccountEvents } from "@/features/accounts/queries";
import { useGameEvents } from "@/features/launch/queries";
import { useBackdrop } from "@/features/background/useBackdrop";
import { useGlobalShortcuts } from "@/features/navigation/useGlobalShortcuts";
import { useNavHistory } from "@/features/navigation/useNavHistory";
import { CreateProfileDialog } from "@/features/profiles/CreateProfileDialog";
import { WelcomeScreen } from "@/features/welcome/WelcomeScreen";
import { SettingsModal } from "@/pages/settings/SettingsModal";
import { useProfileEvents } from "@/features/profiles/queries";
import { useSettingsEffects } from "@/features/settings/useSettingsEffects";
import { useThemeStore } from "@/features/theme/theme-store";
import { launcherBaseColor } from "@/lib/color";
import { EASE_POWER3_OUT, playEntrance } from "@/lib/motion";

import { RailLayout } from "./Rail";
import { Sidebar } from "./Sidebar";
import { TitleBar } from "./TitleBar";

function BorderGlowEffects({ accent }: { accent: string }) {
  const horizontal = `linear-gradient(to right, transparent, ${accent}70, transparent)`;
  const vertical = `linear-gradient(to bottom, transparent, ${accent}70, transparent)`;
  return (
    <>
      <div
        className="absolute top-0 right-0 left-0 z-30 h-[2px]"
        style={{ background: horizontal }}
      />
      <div
        className="absolute right-0 bottom-0 left-0 z-30 h-[2px]"
        style={{ background: horizontal }}
      />
      <div
        className="absolute top-0 bottom-0 left-0 z-30 w-[2px]"
        style={{ background: vertical }}
      />
      <div
        className="absolute top-0 right-0 bottom-0 z-30 w-[2px]"
        style={{ background: vertical }}
      />
    </>
  );
}

export function AppShell() {
  const history = useNavHistory();
  const handle = useRouteHandle();
  const onPlayPage = handle.backdrop === "grid";
  const accent = useThemeStore((state) => state.accentColor.value);
  const backdrop = useBackdrop(onPlayPage);
  const launcherRef = useRef<HTMLDivElement>(null);
  useSettingsEffects();
  useProfileEvents();
  useAccountEvents();
  useGameEvents();
  useGlobalShortcuts(history.goBack, history.goForward);

  useEffect(() => {
    playEntrance(
      launcherRef.current,
      [
        { opacity: 0, transform: "scale(0.95)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 800, easing: EASE_POWER3_OUT },
    );
  }, []);

  const base = launcherBaseColor(accent);
  const imageVisible = backdrop !== null && backdrop.imageUrl !== null;

  return (
    <div
      ref={launcherRef}
      className="relative flex h-full w-full overflow-hidden border-2 bg-black/50 backdrop-blur-lg"
      style={{
        backgroundColor: base,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundImage: imageVisible
          ? `linear-gradient(to bottom right, ${launcherBaseColor(accent, 0.3)}, rgba(0,0,0,0.5))`
          : `linear-gradient(to bottom right, ${base}, rgba(0,0,0,0.9))`,
        borderColor: `${accent}30`,
        boxShadow: `0 0 15px ${accent}30, inset 0 0 10px ${accent}20`,
      }}
    >
      <BorderGlowEffects accent={accent} />
      <Sidebar />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TitleBar
          canGoBack={history.canGoBack}
          canGoForward={history.canGoForward}
          onBack={history.goBack}
          onForward={history.goForward}
        />

        <div className="relative flex-1 overflow-hidden">
          <Backdrop onPlayPage={onPlayPage} />
          {onPlayPage && <PlayBackdrop />}
          <div className="custom-scrollbar relative z-10 h-full overflow-hidden">
            <RailLayout hidden={handle.hideRail === true}>
              <Outlet />
            </RailLayout>
          </div>
        </div>
      </div>

      <LoginDialog />
      <CreateProfileDialog />
      <SettingsModal />
      <WelcomeScreen />
    </div>
  );
}
