/*
 * Settings dialog: tab sidebar with search and section links, content on the right.
 * Adapted from the NoRisk Client launcher (src/components/ui/settings/SettingsShell.tsx and
 * src/components/tabs/SettingsTab.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Nyron saves every change immediately
 * through its settings query, so the reference's draft/auto-save buffer is not needed.
 */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { SearchWithFilters } from "@/components/ui/SearchWithFilters";
import { Tooltip } from "@/components/ui/Tooltip";
import { useSettings } from "@/features/settings/queries";
import { useSettingsModal } from "@/features/settings/settings-modal-store";
import { useThemeStore } from "@/features/theme/theme-store";
import { errorMessage } from "@/lib/errors";
import { featurePhase, featureVisibility } from "@/lib/features";
import { cn } from "@/lib/cn";

import { AboutTab } from "./AboutTab";
import { AccountsTab } from "./AccountsTab";
import { AdvancedTab } from "./AdvancedTab";
import { AppearanceTab } from "./AppearanceTab";
import { GeneralTab } from "./GeneralTab";
import { SettingsSearchContext, useSettingsSearchState } from "./settings-search";
import { StorageTab } from "./StorageTab";
import { SEARCHABLE_TABS, SETTINGS_TABS, type SettingsTabId } from "./tabs";
import { useOpenTarget } from "./useOpenTarget";

/** Distance from the top of the content at which a section counts as current. */
const SPY_LINE_PX = 80;

export function SettingsModal() {
  const { t } = useTranslation(["settings"]);
  const open = useSettingsModal((state) => state.open);
  const tab = useSettingsModal((state) => state.tab);
  const closeSettings = useSettingsModal((state) => state.closeSettings);
  const openTarget = useOpenTarget();

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) closeSettings();
      }}
      title={t("settings:title")}
      header={<Icon icon="solar:settings-bold" className="h-8 w-8" />}
      headerActions={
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
      }
      size="xl"
      flush
      className="h-[85vh] min-h-[600px] !max-w-6xl"
    >
      <SettingsBody initialTab={tab} />
    </Modal>
  );
}

function SettingsBody({ initialTab }: { initialTab: SettingsTabId }) {
  const { t } = useTranslation(["settings", "common"]);
  const accent = useThemeStore((state) => state.accentColor.value);
  const settings = useSettings();
  const search = useSettingsSearchState();
  const query = search.query;
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sidebarListRef = useRef<HTMLDivElement>(null);
  const spySuppressed = useRef(false);
  const spyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tabs = SETTINGS_TABS.filter(
    (tab) => tab.feature === undefined || featureVisibility(tab.feature) !== "hidden",
  );
  const sectionsOf = (id: SettingsTabId) =>
    SETTINGS_TABS.find((tab) => tab.id === id)?.sections ?? [];

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [activeTab, query]);

  useEffect(() => {
    if (activeSection === null) return;
    sidebarListRef.current
      ?.querySelector(`[data-section-id="${activeSection}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeSection]);

  useEffect(
    () => () => {
      if (spyTimeout.current) clearTimeout(spyTimeout.current);
    },
    [],
  );

  // Scroll spy: the last section whose top passed the line is the current one.
  const loaded = settings.data !== undefined;
  useEffect(() => {
    const root = contentRef.current;
    const ids = SETTINGS_TABS.find((tab) => tab.id === activeTab)?.sections ?? [];
    if (query || !root || ids.length === 0) {
      setActiveSection(null);
      return;
    }
    const onScroll = () => {
      if (spySuppressed.current) return;
      const rootTop = root.getBoundingClientRect().top;
      let current = ids[0] ?? null;
      for (const id of ids) {
        const element = document.getElementById(`settings-section-${id}`);
        if (element && element.getBoundingClientRect().top - rootTop <= SPY_LINE_PX) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
    };
  }, [activeTab, query, loaded]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(`settings-section-${id}`);
    if (!element) return;
    spySuppressed.current = true;
    setActiveSection(id);
    if (spyTimeout.current) clearTimeout(spyTimeout.current);
    spyTimeout.current = setTimeout(() => {
      spySuppressed.current = false;
    }, 500);
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectTab = (id: SettingsTabId) => {
    search.setValue("");
    setActiveTab(id);
  };

  const renderTab = (id: SettingsTabId): ReactNode => {
    if (id === "storage") return <StorageTab />;
    if (id === "accounts") return <AccountsTab />;
    if (id === "advanced") return <AdvancedTab />;
    if (id === "about") return <AboutTab />;
    if (settings.error) {
      return (
        <div className="my-4 rounded-lg border-2 border-red-700/50 bg-red-900/30 p-6">
          <div className="flex items-start gap-3">
            <Icon
              icon="solar:danger-triangle-bold"
              className="mt-1 h-8 w-8 shrink-0 text-red-400"
            />
            <div>
              <h3 className="mb-2 font-smallcaps text-base text-red-300">
                {t("settings:loadFailed")}
              </h3>
              <p className="mb-4 font-minecraft text-sm text-red-200/80">
                {errorMessage(settings.error)}
              </p>
              <Button
                tone="neutral"
                size="sm"
                icon={<Icon icon="solar:refresh-bold" className="h-5 w-5" />}
                onClick={() => void settings.refetch()}
              >
                {t("common:actions.retry")}
              </Button>
            </div>
          </div>
        </div>
      );
    }
    if (!settings.data) {
      return (
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <Icon
              icon="svg-spinners:ring-resize"
              className="mx-auto mb-4 h-10 w-10 text-white/70"
            />
            <p className="font-smallcaps text-base text-white/70">{t("settings:loading")}</p>
          </div>
        </div>
      );
    }
    if (id === "general") return <GeneralTab settings={settings.data} />;
    if (id === "appearance") return <AppearanceTab settings={settings.data} />;
    return null;
  };

  const searched = SEARCHABLE_TABS.filter((id) => tabs.some((tab) => tab.id === id));
  const body =
    query && searched.length > 0 ? (
      <div className="space-y-6">
        {[activeTab, ...searched.filter((id) => id !== activeTab)]
          .filter((id) => searched.includes(id))
          .map((id) => (
            <Fragment key={id}>{renderTab(id)}</Fragment>
          ))}
      </div>
    ) : (
      renderTab(activeTab)
    );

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
        <div ref={sidebarListRef} className="custom-scrollbar flex-1 space-y-0 overflow-y-auto">
          {tabs.map((tab) => {
            const label = t(`settings:tabs.${tab.id}`);
            const unavailable =
              tab.feature !== undefined && featureVisibility(tab.feature) === "disabled";
            if (unavailable && tab.feature !== undefined) {
              return (
                <Tooltip
                  key={tab.id}
                  content={t("common:feature.unavailable", { phase: featurePhase(tab.feature) })}
                  side="right"
                >
                  <span
                    tabIndex={0}
                    aria-disabled="true"
                    className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-white/30"
                  >
                    <Icon icon={tab.icon} className="h-6 w-6" />
                    <span className="font-smallcaps text-lg">{label}</span>
                  </span>
                </Tooltip>
              );
            }
            const isActive = activeTab === tab.id;
            return (
              <div key={tab.id}>
                <button
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border-0 px-3 py-2.5 text-left transition-colors outline-none",
                    isActive
                      ? "text-white"
                      : "bg-transparent text-white/60 hover:bg-white/5 hover:text-white/90",
                  )}
                  style={isActive ? { backgroundColor: `${accent}26` } : undefined}
                  onClick={() => {
                    selectTab(tab.id);
                  }}
                >
                  <Icon
                    icon={tab.icon}
                    className="h-6 w-6 transition-colors duration-200"
                    style={{ color: isActive ? accent : undefined }}
                  />
                  <span className="font-smallcaps text-lg transition-colors duration-200">
                    {label}
                  </span>
                </button>
                {isActive && !query && sectionsOf(tab.id).length > 0 && (
                  <div className="mt-1 ml-5 flex flex-col border-l border-white/10">
                    {sectionsOf(tab.id).map((section) => {
                      const sectionActive = activeSection === section;
                      return (
                        <button
                          key={section}
                          type="button"
                          data-section-id={section}
                          className={cn(
                            "-ml-px w-full border-l-2 py-1.5 pr-2 pl-4 text-left font-smallcaps text-base transition-[color,border-color] duration-150 outline-none",
                            sectionActive
                              ? "text-white"
                              : "border-transparent text-white/40 hover:text-white/75",
                          )}
                          style={sectionActive ? { borderColor: accent } : undefined}
                          onClick={() => {
                            scrollToSection(section);
                          }}
                        >
                          {t(`settings:sub.${section}`)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center">
        <div className="mx-4 my-3 h-[85%] border-l border-white/10" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          ref={contentRef}
          className="custom-scrollbar min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-5 py-2"
        >
          <SettingsSearchContext.Provider value={query}>{body}</SettingsSearchContext.Provider>
        </div>
      </div>
    </div>
  );
}
