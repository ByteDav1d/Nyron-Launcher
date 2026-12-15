import { Blocks, Flag, FolderOpen, Play, Settings, Shirt, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import { MAIN_NAV, ROUTES, type MainNavKey } from "@/app/routes";
import logo from "@/assets/brand/nyron-logo.png";
import { useSettings } from "@/features/settings/queries";

import { NavButton } from "./NavButton";
import { NavTooltip } from "./NavTooltip";

const ICONS: Record<MainNavKey, LucideIcon> = {
  play: Play,
  profiles: FolderOpen,
  content: Blocks,
  skins: Shirt,
  capes: Flag,
};

/** Staggered entrance (design kit 4): 50 ms per item. */
function staggered(index: number): CSSProperties {
  return { animationDelay: `calc(${String(index)} * var(--nyr-stagger))` };
}

interface NavItemProps {
  to: string;
  label: string;
  shortcut: string;
  icon: LucideIcon;
  index: number;
  end?: boolean;
  showLabel: boolean;
}

function NavItem({ to, label, shortcut, icon: Icon, index, end = false, showLabel }: NavItemProps) {
  return (
    <li className="animate-slide-in-left" style={staggered(index)}>
      <NavTooltip label={label} hint={shortcut}>
        <NavLink
          to={to}
          end={end}
          aria-label={label}
          className="group flex justify-center outline-none"
        >
          {({ isActive }) => (
            <NavButton
              active={isActive}
              label={showLabel ? label : undefined}
              icon={
                <Icon
                  size={28}
                  strokeWidth={2.25}
                  fill={isActive && Icon === Play ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              }
            />
          )}
        </NavLink>
      </NavTooltip>
    </li>
  );
}

/**
 * Left navigation column (design kit 3/4): accent-tinted glass strip with the logo, the main
 * tiles and settings separated at the bottom.
 */
export function Sidebar() {
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const showLabels = settings?.appearance.show_nav_labels ?? true;

  return (
    <nav
      aria-label={t("nav.label")}
      className="glass-panel z-10 flex h-full w-(--nyr-sidebar-width) shrink-0 flex-col items-center border-x-2 border-primary/40 bg-primary/40 py-6 shadow-[inset_0_0_10px_var(--nyr-primary-a20)]"
    >
      <NavLink
        to={ROUTES.settingsSection("about")}
        aria-label={t("nav.about")}
        className="animate-slide-in-left mb-12 rounded-md transition-transform duration-(--nyr-dur-tile) ease-nyr outline-none hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/40"
      >
        <img
          src={logo}
          alt=""
          className="size-12 drop-shadow-[0_4px_0_rgb(0_0_0/0.3)] select-none"
          draggable={false}
        />
      </NavLink>

      <ul className="flex flex-1 flex-col items-center gap-4">
        {MAIN_NAV.map((item, index) => (
          <NavItem
            key={item.key}
            index={index + 1}
            to={item.path}
            end={item.path === ROUTES.play}
            label={t(`nav.${item.key}`)}
            shortcut={t("nav.shortcut", { key: index + 1 })}
            icon={ICONS[item.key]}
            showLabel={showLabels}
          />
        ))}
      </ul>

      <ul className="mt-4 flex flex-col items-center">
        <NavItem
          index={MAIN_NAV.length + 1}
          to={ROUTES.settings}
          label={t("nav.settings")}
          shortcut={t("nav.shortcut", { key: "," })}
          icon={Settings}
          showLabel={false}
        />
      </ul>
    </nav>
  );
}
