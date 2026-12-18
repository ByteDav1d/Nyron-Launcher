/*
 * Window frame of the launcher: an accent-tinted surface with lit edges that holds the sidebar,
 * the title bar, the page area with its backdrop and the right-hand rail, plus the dialogs that
 * can open from anywhere.
 */
import { type CSSProperties, useEffect, useRef } from "react";
import { Outlet } from "react-router";

import { useRouteHandle } from "@/app/route-handle";
import { Backdrop, PlayBackdrop } from "@/components/background/Backdrop";
import { LoginDialog } from "@/features/accounts/LoginDialog";
import { useAccountEvents } from "@/features/accounts/queries";
import { useBackdrop } from "@/features/background/useBackdrop";
import { useGameEvents } from "@/features/launch/queries";
import { useGlobalShortcuts } from "@/features/navigation/useGlobalShortcuts";
import { useNavHistory } from "@/features/navigation/useNavHistory";
import { CreateProfileDialog } from "@/features/profiles/CreateProfileDialog";
import { useProfileEvents } from "@/features/profiles/queries";
import { useSettingsEffects } from "@/features/settings/useSettingsEffects";
import { tintedBase } from "@/features/theme/palette";
import { useTheme } from "@/features/theme/theme";
import { WelcomeScreen } from "@/features/welcome/WelcomeScreen";
import { EASE_POWER3_OUT, playEntrance } from "@/lib/motion";
import { SettingsModal } from "@/pages/settings/SettingsModal";

import { RailLayout } from "./Rail";
import { Sidebar } from "./Sidebar";
import { TitleBar } from "./TitleBar";

/** A thin light line along each window edge that fades out towards the corners. */
const EDGES = [
  { place: "top-0 right-0 left-0 h-[2px]", towards: "right" },
  { place: "right-0 bottom-0 left-0 h-[2px]", towards: "right" },
  { place: "top-0 bottom-0 left-0 w-[2px]", towards: "bottom" },
  { place: "top-0 right-0 bottom-0 w-[2px]", towards: "bottom" },
] as const;

function LitEdges() {
  return EDGES.map(({ place, towards }) => (
    <div
      key={place}
      className={`absolute z-30 ${place}`}
      style={{
        background: `linear-gradient(to ${towards}, transparent, var(--accent-a70), transparent)`,
      }}
    />
  ));
}

/** The whole window grows in slightly when the launcher opens. */
const GROW_IN: Keyframe[] = [
  { opacity: 0, transform: "scale(0.95)" },
  { opacity: 1, transform: "scale(1)" },
];

/**
 * Surface colours: a dark base mixed from the accent, with a diagonal fade to black. With a
 * background picture the fade starts lighter and stays more see-through.
 */
function surface(accent: string, withPicture: boolean): CSSProperties {
  const base = tintedBase(accent);
  const from = withPicture ? tintedBase(accent, 0.3) : base;
  const to = withPicture ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.9)";
  return {
    backgroundColor: base,
    backgroundImage: `linear-gradient(to bottom right, ${from}, ${to})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    borderColor: "var(--accent-a30)",
    boxShadow: "0 0 15px var(--accent-a30), inset 0 0 10px var(--accent-a20)",
  };
}

/** Subscriptions that live as long as the window: settings, profile, account and game events. */
function useShellServices(goBack: () => void, goForward: () => void) {
  useSettingsEffects();
  useProfileEvents();
  useAccountEvents();
  useGameEvents();
  useGlobalShortcuts(goBack, goForward);
}

export function AppShell() {
  const history = useNavHistory();
  const route = useRouteHandle();
  const playing = route.backdrop === "grid";
  const accent = useTheme((theme) => theme.accent.base);
  const picture = useBackdrop(playing);
  const frame = useRef<HTMLDivElement>(null);
  useShellServices(history.goBack, history.goForward);

  useEffect(() => {
    playEntrance(frame.current, GROW_IN, { duration: 800, easing: EASE_POWER3_OUT });
  }, []);

  return (
    <div
      ref={frame}
      style={surface(accent, picture !== null && picture.imageUrl !== null)}
      className="relative flex h-full w-full overflow-hidden border-2 bg-black/50 backdrop-blur-lg"
    >
      <LitEdges />
      <Sidebar />
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TitleBar
          canGoBack={history.canGoBack}
          canGoForward={history.canGoForward}
          onBack={history.goBack}
          onForward={history.goForward}
        />
        <div className="relative flex-1 overflow-hidden">
          <Backdrop onPlayPage={playing} />
          {playing && <PlayBackdrop />}
          <div className="custom-scrollbar relative z-10 h-full overflow-hidden">
            <RailLayout hidden={route.hideRail === true}>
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
