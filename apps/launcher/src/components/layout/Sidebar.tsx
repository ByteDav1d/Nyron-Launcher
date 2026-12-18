/*
 * Left navigation column: logo (opens "About"), one tile per main page and the settings tile at
 * the bottom. Hovering a tile shows its name in a floating label beside the column.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { MAIN_NAV, type MainNavKey, ROUTES } from "@/app/routes";
import logo from "@/assets/brand/nyron-logo.png";
import { Icon } from "@/components/ui/Icon";
import { useSettingsModal } from "@/features/settings/settings-modal-store";
import { useTheme } from "@/features/theme/theme";
import { EASE_POWER2_OUT, playEntrance } from "@/lib/motion";

import { NavButton } from "./NavButton";
import { NavTooltip } from "./NavTooltip";

const PAGE_ICONS: Record<MainNavKey, string> = {
  play: "solar:play-bold",
  profiles: "solar:user-id-bold",
  content: "solar:widget-bold",
  skins: "solar:emoji-funny-circle-bold",
  capes: "solar:shop-bold",
};

/** Where a tile leads: a page path, or `null` for the settings dialog. */
interface Destination {
  key: string;
  icon: string;
  label: string;
  path: string | null;
}

/** Floating label next to a hovered tile (viewport coordinates of its left middle). */
interface HoverLabel {
  text: string;
  top: number;
  left: number;
}

/** Gap between the tile and its floating label. */
const LABEL_GAP = 12;

/** Tiles slide in from the left one after another. */
const SLIDE_IN: Keyframe[] = [
  { opacity: 0, transform: "translateX(-20px)" },
  { opacity: 1, transform: "translateX(0)" },
];

const COLUMN = {
  backgroundColor: "rgba(var(--accent-rgb), 0.4)",
  borderLeft: "2px solid var(--accent-a60)",
  borderRight: "2px solid var(--accent-a60)",
  boxShadow: "0 0 10px var(--accent-a30) inset",
} as const;

function onPage(pathname: string, path: string): boolean {
  if (path === ROUTES.play) return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

interface TileProps {
  destination: Destination;
  active: boolean;
  caption: boolean;
  onOpen: () => void;
  onHover: (label: HoverLabel | null) => void;
}

function Tile({ destination, active, caption, onOpen, onHover }: TileProps) {
  const holder = useRef<HTMLDivElement>(null);
  return (
    <div ref={holder} data-nav-entry="" className="group relative flex flex-col items-center">
      <NavButton
        icon={<Icon icon={destination.icon} className="h-8 w-8" />}
        label={caption ? destination.label : undefined}
        isActive={active}
        aria-label={destination.label}
        aria-current={active ? "page" : undefined}
        onClick={onOpen}
        onMouseEnter={() => {
          const box = holder.current?.getBoundingClientRect();
          if (box === undefined) return;
          onHover({
            text: destination.label,
            top: box.top + box.height / 2,
            left: box.right + LABEL_GAP,
          });
        }}
        onMouseLeave={() => {
          onHover(null);
        }}
      />
    </div>
  );
}

export function Sidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const captions = useTheme((theme) => theme.navLabels);
  const settingsOpen = useSettingsModal((state) => state.open);
  const openSettings = useSettingsModal((state) => state.openSettings);
  const column = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<HoverLabel | null>(null);

  useEffect(() => {
    column.current?.querySelectorAll("[data-nav-entry]").forEach((entry, position) => {
      playEntrance(entry, SLIDE_IN, {
        duration: 400,
        delay: position * 50,
        easing: EASE_POWER2_OUT,
      });
    });
  }, []);

  const pages: Destination[] = MAIN_NAV.map(({ key, path }) => ({
    key,
    path,
    icon: PAGE_ICONS[key],
    label: t(`nav.${key}`),
  }));
  const settings: Destination = {
    key: "settings",
    path: null,
    icon: "solar:settings-bold",
    label: t("nav.settings"),
  };

  const tile = (destination: Destination) => {
    const { path } = destination;
    const active = path === null ? settingsOpen : !settingsOpen && onPage(pathname, path);
    return (
      <Tile
        key={destination.key}
        destination={destination}
        active={active}
        caption={path !== null && captions}
        onHover={setHover}
        onOpen={() => {
          if (path === null) openSettings();
          else void navigate(path);
        }}
      />
    );
  };

  return (
    <>
      <nav
        ref={column}
        aria-label={t("nav.label")}
        style={COLUMN}
        className="z-10 flex h-full w-24 shrink-0 flex-col items-center py-6 backdrop-blur-lg"
      >
        <div className="mb-12">
          <button
            type="button"
            aria-label={t("nav.about")}
            onClick={() => {
              openSettings("about");
            }}
            className="relative h-10 w-10 cursor-pointer transition-transform duration-200 hover:scale-105"
          >
            <img src={logo} alt="" draggable={false} className="h-full w-full object-contain" />
          </button>
        </div>
        <div className="flex min-h-[400px] flex-1 flex-col items-center space-y-4">
          {pages.map(tile)}
        </div>
        <div className="mt-4 flex flex-col items-center space-y-4">{tile(settings)}</div>
      </nav>
      {hover !== null &&
        createPortal(
          <div
            className="pointer-events-none fixed"
            style={{
              top: `${String(hover.top)}px`,
              left: `${String(hover.left)}px`,
              zIndex: 9999,
              transform: "translateY(-50%)",
            }}
          >
            <NavTooltip>{hover.text}</NavTooltip>
          </div>,
          document.body,
        )}
    </>
  );
}
