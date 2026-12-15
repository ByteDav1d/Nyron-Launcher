import { Blocks, Flag, FolderOpen, Play, Settings, Shirt, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import { MAIN_NAV, ROUTES, type MainNavKey } from "@/app/routes";
import logo from "@/assets/brand/nyron-logo.png";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

const ICONS: Record<MainNavKey, LucideIcon> = {
  play: Play,
  profiles: FolderOpen,
  content: Blocks,
  skins: Shirt,
  capes: Flag,
};

interface NavItemProps {
  to: string;
  label: string;
  shortcut: string;
  icon: LucideIcon;
  end?: boolean;
  /** Icon only (settings at the bottom); the label stays for screen readers. */
  iconOnly?: boolean;
}

/** One navigation entry: a square tile, filled and framed while active. */
function NavItem({ to, label, shortcut, icon: Icon, end = false, iconOnly = false }: NavItemProps) {
  return (
    <Tooltip content={iconOnly ? `${label} · ${shortcut}` : shortcut} side="right">
      <NavLink
        to={to}
        end={end}
        aria-label={iconOnly ? label : undefined}
        className="group flex w-full justify-center py-1.5 outline-none"
      >
        {({ isActive }) => (
          <span
            className={cn(
              "flex size-16 flex-col items-center justify-center gap-1.5 rounded-sm border transition-colors duration-(--nyr-dur-hover) ease-nyr group-focus-visible:border-primary",
              isActive
                ? "border-primary bg-sidebar-active text-text-1 shadow-[inset_0_-3px_0_var(--nyr-primary),inset_0_1px_0_var(--nyr-highlight),0_0_18px_var(--nyr-primary-soft)]"
                : "border-transparent text-text-2 group-hover:bg-white/5 group-hover:text-text-1",
            )}
          >
            <Icon
              size={iconOnly ? 24 : 26}
              strokeWidth={2}
              fill={isActive && Icon === Play ? "currentColor" : "none"}
              aria-hidden="true"
            />
            {!iconOnly && (
              <span className="text-[10px] font-display tracking-wider uppercase">{label}</span>
            )}
          </span>
        )}
      </NavLink>
    </Tooltip>
  );
}

/** Left navigation column: logo, square tiles, settings at the bottom (reference layout). */
export function Sidebar() {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t("nav.label")}
      className="flex w-(--nyr-sidebar-width) shrink-0 flex-col items-stretch border-r border-primary/35 bg-sidebar shadow-[inset_-1px_0_0_var(--nyr-highlight)]"
    >
      <NavLink
        to={ROUTES.play}
        aria-label={t("nav.home")}
        data-tauri-drag-region
        className="flex h-(--nyr-titlebar-height) shrink-0 items-center justify-center"
      >
        <img src={logo} alt="" className="size-10 select-none" draggable={false} />
      </NavLink>

      <ul className="flex flex-col gap-1 pt-3">
        {MAIN_NAV.map((item, index) => (
          <li key={item.key}>
            <NavItem
              to={item.path}
              end={item.path === ROUTES.play}
              label={t(`nav.${item.key}`)}
              shortcut={t("nav.shortcut", { key: index + 1 })}
              icon={ICONS[item.key]}
            />
          </li>
        ))}
      </ul>

      <div className="mt-auto pb-3">
        <NavItem
          to={ROUTES.settings}
          label={t("nav.settings")}
          shortcut={t("nav.shortcut", { key: "," })}
          icon={Settings}
          iconOnly
        />
      </div>
    </nav>
  );
}
