/*
 * Settings dialog. Left: search, the tabs and, under the open tab, links to its sections (the one
 * in view is marked while scrolling). Right: the open tab, or during a search every searchable tab
 * with only the matching rows. Every change is saved at once through the settings query.
 */
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { SearchWithFilters } from "@/components/ui/SearchWithFilters";
import { Tooltip } from "@/components/ui/Tooltip";
import { useSettings } from "@/features/settings/queries";
import { useSettingsModal } from "@/features/settings/settings-modal-store";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/errors";
import { featurePhase, featureVisibility } from "@/lib/features";

import { AboutTab } from "./AboutTab";
import { AccountsTab } from "./AccountsTab";
import { AdvancedTab } from "./AdvancedTab";
import { AppearanceTab } from "./AppearanceTab";
import { GeneralTab } from "./GeneralTab";
import { SettingsSearchContext, useSettingsSearchState } from "./settings-search";
import { StorageTab } from "./StorageTab";
import { SEARCHABLE_TABS, SETTINGS_TABS, type SettingsTabDef, type SettingsTabId } from "./tabs";
import { useOpenTarget } from "./useOpenTarget";

/** A section counts as "in view" once its top is this close to the top of the content. */
const VIEW_LINE_PX = 80;
/** After a click on a section link the smooth scroll may not move the marker for this long. */
const CLICK_HOLD_MS = 500;

const sectionElement = (id: string) => document.getElementById(`settings-section-${id}`);
const sectionsOf = (id: SettingsTabId) =>
  SETTINGS_TABS.find((tab) => tab.id === id)?.sections ?? [];

export function SettingsModal() {
  const { t } = useTranslation(["settings"]);
  const open = useSettingsModal((modal) => modal.open);
  const tab = useSettingsModal((modal) => modal.tab);
  const close = useSettingsModal((modal) => modal.closeSettings);
  const openTarget = useOpenTarget();
  const folderButton = (
    <ActionButton
      label={t("settings:openDirectory")}
      icon="solar:folder-bold"
      variant="highlight"
      size="sm"
      tooltip={t("settings:openDirectoryTooltip")}
      onClick={() => {
        openTarget.mutate("data_dir");
      }}
    />
  );
  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      title={t("settings:title")}
      header={<Icon icon="solar:settings-bold" className="h-8 w-8" />}
      headerActions={folderButton}
      size="xl"
      flush
      className="h-[85vh] min-h-[600px] !max-w-6xl"
    >
      <Settings firstTab={tab} />
    </Modal>
  );
}

/**
 * Marks the section in view: the last one whose top has passed the view line. `jumpTo` scrolls
 * to a section and marks it right away.
 */
function useSectionInView(
  scroller: React.RefObject<HTMLDivElement | null>,
  tab: SettingsTabId,
  paused: boolean,
  ready: boolean,
) {
  const [inView, setInView] = useState<string | null>(null);
  const holding = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (holdTimer.current !== null) clearTimeout(holdTimer.current);
    },
    [],
  );

  useEffect(() => {
    const root = scroller.current;
    const ids = sectionsOf(tab);
    if (paused || root === null || ids.length === 0) return;
    const measure = () => {
      if (holding.current) return;
      const top = root.getBoundingClientRect().top;
      const passed = ids.filter((id) => {
        const element = sectionElement(id);
        return element !== null && element.getBoundingClientRect().top - top <= VIEW_LINE_PX;
      });
      setInView(passed.at(-1) ?? ids[0] ?? null);
    };
    measure();
    root.addEventListener("scroll", measure, { passive: true });
    return () => {
      root.removeEventListener("scroll", measure);
    };
  }, [scroller, tab, paused, ready]);

  const jumpTo = (id: string) => {
    const element = sectionElement(id);
    if (element === null) return;
    holding.current = true;
    setInView(id);
    if (holdTimer.current !== null) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      holding.current = false;
    }, CLICK_HOLD_MS);
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Only a section of the open tab counts, and none while searching.
  const sections: readonly string[] = sectionsOf(tab);
  const current = !paused && inView !== null && sections.includes(inView) ? inView : null;
  return { inView: current, jumpTo };
}

function LoadFailed({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation(["settings", "common"]);
  return (
    <div className="my-4 rounded-lg border-2 border-red-700/50 bg-red-900/30 p-6">
      <div className="flex items-start gap-3">
        <Icon icon="solar:danger-triangle-bold" className="mt-1 h-8 w-8 shrink-0 text-red-400" />
        <div>
          <h3 className="mb-2 font-smallcaps text-base text-red-300">{t("settings:loadFailed")}</h3>
          <p className="mb-4 font-minecraft text-sm text-red-200/80">{errorMessage(error)}</p>
          <Button
            tone="neutral"
            size="sm"
            icon={<Icon icon="solar:refresh-bold" className="h-5 w-5" />}
            onClick={onRetry}
          >
            {t("common:actions.retry")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Loading() {
  const { t } = useTranslation(["settings"]);
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="text-center">
        <Icon icon="svg-spinners:ring-resize" className="mx-auto mb-4 h-10 w-10 text-white/70" />
        <p className="font-smallcaps text-base text-white/70">{t("settings:loading")}</p>
      </div>
    </div>
  );
}

/** Content of one tab; the tabs built on the stored settings wait for them. */
function TabContent({ id }: { id: SettingsTabId }) {
  const settings = useSettings();
  switch (id) {
    case "storage":
      return <StorageTab />;
    case "accounts":
      return <AccountsTab />;
    case "advanced":
      return <AdvancedTab />;
    case "about":
      return <AboutTab />;
    default:
      break;
  }
  if (settings.error)
    return <LoadFailed error={settings.error} onRetry={() => void settings.refetch()} />;
  if (settings.data === undefined) return <Loading />;
  if (id === "general") return <GeneralTab settings={settings.data} />;
  if (id === "appearance") return <AppearanceTab settings={settings.data} />;
  return null;
}

function LockedTab({
  tab,
  feature,
}: {
  tab: SettingsTabDef;
  feature: NonNullable<SettingsTabDef["feature"]>;
}) {
  const { t } = useTranslation(["settings", "common"]);
  return (
    <Tooltip
      content={t("common:feature.unavailable", { phase: featurePhase(feature) })}
      side="right"
    >
      <span
        tabIndex={0}
        aria-disabled="true"
        className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-white/30"
      >
        <Icon icon={tab.icon} className="h-6 w-6" />
        <span className="font-smallcaps text-lg">{t(`settings:tabs.${tab.id}`)}</span>
      </span>
    </Tooltip>
  );
}

function SectionLinks({
  tab,
  inView,
  onJump,
}: {
  tab: SettingsTabId;
  inView: string | null;
  onJump: (id: string) => void;
}) {
  const { t } = useTranslation(["settings"]);
  return (
    <div className="mt-1 ml-5 flex flex-col border-l border-white/10">
      {sectionsOf(tab).map((section) => {
        const marked = inView === section;
        return (
          <button
            key={section}
            type="button"
            data-section-id={section}
            style={marked ? { borderColor: "var(--accent)" } : undefined}
            onClick={() => {
              onJump(section);
            }}
            className={cn(
              "-ml-px w-full border-l-2 py-1.5 pr-2 pl-4 text-left font-smallcaps text-base transition-[color,border-color] duration-150 outline-none",
              marked ? "text-white" : "border-transparent text-white/40 hover:text-white/75",
            )}
          >
            {t(`settings:sub.${section}`)}
          </button>
        );
      })}
    </div>
  );
}

function TabLink({
  tab,
  open,
  onOpen,
  children,
}: {
  tab: SettingsTabDef;
  open: boolean;
  onOpen: () => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation(["settings"]);
  return (
    <div>
      <button
        type="button"
        aria-current={open ? "page" : undefined}
        style={open ? { backgroundColor: "var(--accent-a26)" } : undefined}
        onClick={onOpen}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border-0 px-3 py-2.5 text-left transition-colors outline-none",
          open ? "text-white" : "bg-transparent text-white/60 hover:bg-white/5 hover:text-white/90",
        )}
      >
        <Icon
          icon={tab.icon}
          className="h-6 w-6 transition-colors duration-200"
          style={{ color: open ? "var(--accent)" : undefined }}
        />
        <span className="font-smallcaps text-lg transition-colors duration-200">
          {t(`settings:tabs.${tab.id}`)}
        </span>
      </button>
      {children}
    </div>
  );
}

function Settings({ firstTab }: { firstTab: SettingsTabId }) {
  const { t } = useTranslation(["settings", "common"]);
  const loaded = useSettings().data !== undefined;
  const search = useSettingsSearchState();
  const searching = search.query !== "";
  const [tab, setTab] = useState<SettingsTabId>(firstTab);
  const content = useRef<HTMLDivElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const { inView, jumpTo } = useSectionInView(content, tab, searching, loaded);

  const tabs = SETTINGS_TABS.filter(
    ({ feature }) => feature === undefined || featureVisibility(feature) !== "hidden",
  );
  const searchable = SEARCHABLE_TABS.filter((id) => tabs.some((entry) => entry.id === id));

  useEffect(() => {
    if (content.current !== null) content.current.scrollTop = 0;
  }, [tab, search.query]);

  useEffect(() => {
    if (inView === null) return;
    links.current
      ?.querySelector(`[data-section-id="${inView}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [inView]);

  // During a search the open tab comes first, then the other searchable ones.
  const shownTabs =
    searching && searchable.length > 0
      ? [tab, ...searchable.filter((id) => id !== tab)].filter((id) => searchable.includes(id))
      : null;

  return (
    <div className="flex h-full gap-2 p-4">
      <div className="flex w-64 shrink-0 flex-col">
        <div className="px-1 pb-3">
          <SearchWithFilters
            placeholder={t("settings:searchPlaceholder")}
            value={search.value}
            onChange={search.setValue}
            compact
            className="w-full max-w-none"
          />
        </div>
        <div ref={links} className="custom-scrollbar flex-1 space-y-0 overflow-y-auto">
          {tabs.map((entry) => {
            if (entry.feature !== undefined && featureVisibility(entry.feature) === "disabled") {
              return <LockedTab key={entry.id} tab={entry} feature={entry.feature} />;
            }
            const open = tab === entry.id;
            return (
              <TabLink
                key={entry.id}
                tab={entry}
                open={open}
                onOpen={() => {
                  search.setValue("");
                  setTab(entry.id);
                }}
              >
                {open && !searching && sectionsOf(entry.id).length > 0 && (
                  <SectionLinks tab={entry.id} inView={inView} onJump={jumpTo} />
                )}
              </TabLink>
            );
          })}
        </div>
      </div>
      <div className="flex items-center">
        <div className="mx-4 my-3 h-[85%] border-l border-white/10" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          ref={content}
          className="custom-scrollbar min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-5 py-2"
        >
          <SettingsSearchContext.Provider value={search.query}>
            {shownTabs === null ? (
              <TabContent id={tab} />
            ) : (
              <div className="space-y-6">
                {shownTabs.map((id) => (
                  <Fragment key={id}>
                    <TabContent id={id} />
                  </Fragment>
                ))}
              </div>
            )}
          </SettingsSearchContext.Provider>
        </div>
      </div>
    </div>
  );
}
