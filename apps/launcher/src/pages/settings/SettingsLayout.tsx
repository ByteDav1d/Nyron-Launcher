import { useTranslation } from "react-i18next";
import { NavLink, Outlet } from "react-router";

import { ROUTES } from "@/app/routes";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility } from "@/lib/features";

import { SETTINGS_SECTIONS } from "./sections";

const ITEM =
  "block rounded-sm px-3 py-2 text-body transition-colors duration-(--nyr-dur-hover) ease-nyr";

/** Settings: sub-navigation on the left, the selected section on the right. */
export function SettingsLayout() {
  const { t } = useTranslation(["settings", "common"]);
  return (
    <div className="flex min-h-0 flex-1">
      <nav
        aria-label={t("settings:sectionsLabel")}
        className="w-52 shrink-0 border-r border-border bg-bg-1/60 p-3"
      >
        <h1 className="text-label mb-3 px-3 text-text-3">{t("settings:title")}</h1>
        <ul className="flex flex-col gap-0.5">
          {SETTINGS_SECTIONS.map(({ key, feature }) => {
            const visibility = feature === undefined ? "enabled" : featureVisibility(feature);
            if (visibility === "hidden") return null;
            const label = t(`settings:sections.${key}`);
            if (visibility === "disabled" && feature !== undefined) {
              return (
                <li key={key}>
                  <Tooltip
                    content={t("common:feature.unavailable", { phase: featurePhase(feature) })}
                    side="right"
                  >
                    <span
                      tabIndex={0}
                      aria-disabled="true"
                      className={cn(ITEM, "cursor-not-allowed text-text-3")}
                    >
                      {label}
                    </span>
                  </Tooltip>
                </li>
              );
            }
            return (
              <li key={key}>
                <NavLink
                  to={ROUTES.settingsSection(key)}
                  className={({ isActive }) =>
                    cn(
                      ITEM,
                      isActive
                        ? "bg-primary-soft text-text-1"
                        : "text-text-2 hover:bg-bg-3 hover:text-text-1",
                    )
                  }
                >
                  {label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0 flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
