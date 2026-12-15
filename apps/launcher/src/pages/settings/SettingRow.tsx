/*
 * Settings section and row.
 * Adapted from the NoRisk Client launcher (src/components/ui/settings/SettingsSection.tsx and
 * SettingRow.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { Children, isValidElement, type ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import { fuzzyMatch, useSettingsSearch } from "./settings-search";

export interface SettingRowProps {
  label: string;
  description?: ReactNode;
  /** Id of the control, so the label is announced with it. */
  htmlFor?: string;
  disabled?: boolean;
  /** Control below the label instead of beside it. */
  vertical?: boolean;
  /** Extra words the settings search matches. */
  searchKeywords?: string[];
  className?: string;
  children: ReactNode;
}

/** One setting: label + explanation on the left, control on the right. */
export function SettingRow({
  label,
  description,
  htmlFor,
  disabled,
  vertical,
  className,
  children,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        "flex gap-4 border-b border-white/10 py-3 last:border-b-0",
        vertical ? "flex-col" : "items-center justify-between",
        disabled === true && "opacity-50",
        className,
      )}
    >
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="block font-minecraft text-base text-white">
          {label}
        </label>
        {description !== undefined && (
          <div className="mt-0.5 font-minecraft text-xs text-white/50">{description}</div>
        )}
      </div>
      <div className={vertical === true ? "w-full" : "shrink-0"}>{children}</div>
    </div>
  );
}

export interface SettingsSectionProps {
  /** Anchor for the sub-navigation (`settings-section-<id>`). */
  id?: string;
  title: string;
  description?: ReactNode;
  icon?: string;
  headerActions?: ReactNode;
  /** Extra words the settings search matches for the whole section. */
  keywords?: string[];
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/**
 * Titled group of rows. While searching, only rows whose label (or keywords) match stay; a
 * section without any match disappears.
 */
export function SettingsSection({
  id,
  title,
  description,
  icon,
  headerActions,
  keywords,
  className,
  bodyClassName,
  children,
}: SettingsSectionProps) {
  const accent = useThemeStore((state) => state.accentColor.value);
  const query = useSettingsSearch();

  let body: ReactNode = children;
  if (query) {
    const sectionMatch = fuzzyMatch([title, ...(keywords ?? [])].join(" "), query);
    if (!sectionMatch) {
      const kept = Children.toArray(children).filter((child) => {
        if (!isValidElement<{ label?: unknown; searchKeywords?: string[] }>(child)) return false;
        const { label, searchKeywords } = child.props;
        if (typeof label !== "string" && searchKeywords === undefined) return false;
        const hay = [typeof label === "string" ? label : "", ...(searchKeywords ?? [])].join(" ");
        return fuzzyMatch(hay, query);
      });
      if (kept.length === 0) return null;
      body = kept;
    }
  }

  return (
    <section
      id={id === undefined ? undefined : `settings-section-${id}`}
      className={cn("scroll-mt-4", className)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          {icon !== undefined && (
            <Icon icon={icon} className="h-6 w-6 shrink-0" style={{ color: accent }} />
          )}
          <h3
            className="font-smallcaps text-lg leading-none tracking-wide"
            style={{ color: accent }}
          >
            {title}
          </h3>
        </div>
        {headerActions !== undefined && <div className="shrink-0">{headerActions}</div>}
      </div>
      {description !== undefined && (
        <p className="mt-2 font-minecraft text-xs text-white/45">{description}</p>
      )}
      <div className={cn("mt-1", bodyClassName)}>{body}</div>
    </section>
  );
}
