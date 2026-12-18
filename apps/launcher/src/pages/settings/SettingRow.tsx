/*
 * Building blocks of the settings pages: a titled section and a row with label, explanation and
 * control. Sections take part in the settings search.
 */
import { Children, isValidElement, type ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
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

/** One setting: label and explanation on the left, the control on the right (or below). */
export function SettingRow({
  label,
  description,
  htmlFor,
  disabled,
  vertical,
  className,
  children,
}: SettingRowProps) {
  const stacked = vertical === true;
  return (
    <div
      className={cn(
        "flex gap-4 border-b border-white/10 py-3 last:border-b-0",
        stacked ? "flex-col" : "items-center justify-between",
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
      <div className={stacked ? "w-full" : "shrink-0"}>{children}</div>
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

interface Searchable {
  label?: unknown;
  searchKeywords?: string[];
}

/** Whether a row (a child with a string label or search keywords) matches the query. */
function rowMatches(child: ReactNode, query: string): boolean {
  if (!isValidElement<Searchable>(child)) return false;
  const { label, searchKeywords } = child.props;
  const text = typeof label === "string" ? label : "";
  if (text === "" && searchKeywords === undefined) return false;
  return fuzzyMatch([text, ...(searchKeywords ?? [])].join(" "), query);
}

/**
 * Titled group of rows. During a search a section whose title or keywords match stays whole;
 * otherwise only matching rows stay, and without any it disappears.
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
  const query = useSettingsSearch();
  const wholeSection = query === "" || fuzzyMatch([title, ...(keywords ?? [])].join(" "), query);
  const rows = wholeSection
    ? null
    : Children.toArray(children).filter((child) => rowMatches(child, query));
  if (rows !== null && rows.length === 0) return null;

  return (
    <section
      id={id === undefined ? undefined : `settings-section-${id}`}
      className={cn("scroll-mt-4", className)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          {icon !== undefined && (
            <Icon icon={icon} className="h-6 w-6 shrink-0" style={{ color: "var(--accent)" }} />
          )}
          <h3
            className="font-smallcaps text-lg leading-none tracking-wide"
            style={{ color: "var(--accent)" }}
          >
            {title}
          </h3>
        </div>
        {headerActions !== undefined && <div className="shrink-0">{headerActions}</div>}
      </div>
      {description !== undefined && (
        <p className="mt-2 font-minecraft text-xs text-white/45">{description}</p>
      )}
      <div className={cn("mt-1", bodyClassName)}>{rows ?? children}</div>
    </section>
  );
}
