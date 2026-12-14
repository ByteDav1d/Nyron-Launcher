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
}

function NavItem({ to, label, shortcut, icon: Icon, end = false }: NavItemProps) {
  return (
    <Tooltip content={shortcut} side="right">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          cn(
            "group relative flex w-full flex-col items-center gap-1.5 py-3 text-text-2 transition-colors duration-(--nyr-dur-hover) ease-nyr hover:bg-bg-3/60 hover:text-text-1",
            isActive &&
              "bg-linear-to-r from-primary-soft to-transparent text-text-1 shadow-[inset_0_1px_0_var(--nyr-highlight)]",
          )
        }
      >
        {({ isActive }) => (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-2 left-0 w-[3px] bg-primary shadow-[0_0_12px_var(--nyr-primary-glow)] transition-opacity duration-(--nyr-dur-hover)",
                isActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Icon
              size={22}
              strokeWidth={1.75}
              className={cn(
                "transition-transform duration-(--nyr-dur-hover) group-hover:-translate-y-px",
                isActive && "text-primary drop-shadow-[0_0_8px_var(--nyr-primary-glow)]",
              )}
            />
            <span className="text-label">{label}</span>
          </>
        )}
      </NavLink>
    </Tooltip>
  );
}

/** Left navigation column (PROJECT_BRIEF 8.6). */
export function Sidebar() {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t("nav.label")}
      className="flex w-(--nyr-sidebar-width) shrink-0 flex-col items-stretch border-r border-border bg-linear-to-b from-sidebar to-bg-1 shadow-[inset_-1px_0_0_var(--nyr-highlight)]"
    >
      <NavLink
        to={ROUTES.play}
        aria-label={t("nav.home")}
        data-tauri-drag-region
        className="flex h-(--nyr-titlebar-height) shrink-0 items-center justify-center border-b border-border"
      >
        <img src={logo} alt="" className="size-10 select-none" draggable={false} />
      </NavLink>

      <ul className="flex flex-col pt-2">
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

      <div className="mt-auto border-t border-border">
        <NavItem
          to={ROUTES.settings}
          label={t("nav.settings")}
          shortcut={t("nav.shortcut", { key: "," })}
          icon={Settings}
        />
      </div>
    </nav>
  );
}
