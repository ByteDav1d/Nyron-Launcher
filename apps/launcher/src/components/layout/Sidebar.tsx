/*
 * Left navigation column.
 * Adapted from the NoRisk Client launcher (src/components/navigation/VerticalNavbar.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher). GSAP stagger replaced by
 * the Web Animations API with the same timing.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { MAIN_NAV, ROUTES, type MainNavKey } from "@/app/routes";
import logo from "@/assets/brand/nyron-logo.png";
import { Icon } from "@/components/ui/Icon";
import { useSettingsModal } from "@/features/settings/settings-modal-store";
import { useThemeStore } from "@/features/theme/theme-store";
import { withAlpha } from "@/lib/color";
import { EASE_POWER2_OUT, playEntrance } from "@/lib/motion";

import { NavButton } from "./NavButton";
import { NavTooltip } from "./NavTooltip";

const NAV_ICON: Record<MainNavKey, string> = {
  play: "solar:play-bold",
  profiles: "solar:user-id-bold",
  content: "solar:widget-bold",
  skins: "solar:emoji-funny-circle-bold",
  capes: "solar:shop-bold",
};

interface NavItem {
  id: string;
  icon: string;
  label: string;
  /** Route of a page; actions (settings) have none. */
  path?: string;
  isAction?: boolean;
}

function isActivePath(pathname: string, path: string): boolean {
  if (path === ROUTES.play) return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function Sidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const accent = useThemeStore((state) => state.accentColor);
  const showNavLabels = useThemeStore((state) => state.showNavLabels);
  const settingsOpen = useSettingsModal((state) => state.open);
  const openSettings = useSettingsModal((state) => state.openSettings);
  const navRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [tooltip, setTooltip] = useState<{ id: string; top: number; left: number } | null>(null);

  const items: NavItem[] = [
    ...MAIN_NAV.map((entry) => ({
      id: entry.key,
      icon: NAV_ICON[entry.key],
      label: t(`nav.${entry.key}`),
      path: entry.path,
    })),
    {
      id: "settings",
      icon: "solar:settings-bold",
      label: t("nav.settings"),
      isAction: true,
    },
  ];

  useEffect(() => {
    navRef.current?.querySelectorAll(".nav-item").forEach((element, index) => {
      playEntrance(
        element,
        [
          { opacity: 0, transform: "translateX(-20px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 400, delay: index * 50, easing: EASE_POWER2_OUT },
      );
    });
  }, []);

  const showTooltipFor = (id: string) => {
    const rect = buttonRefs.current[id]?.getBoundingClientRect();
    if (!rect) return;
    setTooltip({ id, top: rect.top + rect.height / 2, left: rect.right + 12 });
  };

  const renderItem = (item: NavItem) => {
    const path = item.path;
    const active =
      path === undefined ? settingsOpen : !settingsOpen && isActivePath(pathname, path);
    return (
      <div
        key={item.id}
        className="nav-item group relative flex flex-col items-center"
        ref={(element) => {
          buttonRefs.current[item.id] = element;
        }}
      >
        <NavButton
          icon={<Icon icon={item.icon} className="h-8 w-8" />}
          label={!item.isAction && showNavLabels ? item.label : undefined}
          isActive={active}
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            if (path === undefined) openSettings();
            else void navigate(path);
          }}
          onMouseEnter={() => {
            showTooltipFor(item.id);
          }}
          onMouseLeave={() => {
            setTooltip(null);
          }}
        />
      </div>
    );
  };

  const tooltipLabel = tooltip ? items.find((item) => item.id === tooltip.id)?.label : undefined;

  return (
    <>
      <nav
        ref={navRef}
        aria-label={t("nav.label")}
        className="z-10 flex h-full w-24 shrink-0 flex-col items-center py-6 backdrop-blur-lg"
        style={{
          backgroundColor: withAlpha(accent.value, 0.4),
          borderRight: `2px solid ${accent.value}60`,
          borderLeft: `2px solid ${accent.value}60`,
          boxShadow: `0 0 10px ${accent.value}30 inset`,
        }}
      >
        <div className="mb-12">
          <button
            type="button"
            aria-label={t("nav.about")}
            className="relative h-10 w-10 cursor-pointer transition-transform duration-200 hover:scale-105"
            onClick={() => {
              openSettings("about");
            }}
          >
            <img src={logo} alt="" className="h-full w-full object-contain" draggable={false} />
          </button>
        </div>

        <div className="flex min-h-[400px] flex-1 flex-col items-center space-y-4">
          {items.filter((item) => item.isAction !== true).map(renderItem)}
        </div>

        <div className="mt-4 flex flex-col items-center space-y-4">
          {items.filter((item) => item.isAction === true).map(renderItem)}
        </div>
      </nav>

      {tooltip !== null &&
        tooltipLabel !== undefined &&
        createPortal(
          <div
            className="pointer-events-none fixed"
            style={{
              top: `${String(tooltip.top)}px`,
              left: `${String(tooltip.left)}px`,
              zIndex: 9999,
              transform: "translateY(-50%)",
            }}
          >
            <NavTooltip>{tooltipLabel}</NavTooltip>
          </div>,
          document.body,
        )}
    </>
  );
}
