import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

import { applyAppearance } from "@/features/appearance/accent";
import { useThemeStore } from "@/features/theme/theme-store";
import { effectiveMotion } from "@/features/ui/motion";
import { useUiStore } from "@/features/ui/ui-store";
import { resolveLanguage } from "@/i18n";
import { EVENTS, subscribe } from "@/lib/ipc/events";
import { isTauri } from "@/lib/ipc/window";
import { queryKeys } from "@/lib/query-keys";

import { useSettings } from "./queries";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function useOsPrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

/**
 * Applies settings to the running UI: language (i18n + <html lang>), motion level
 * (<html data-motion>), appearance (accent, radius, blur as CSS variables on <html>) and keeps
 * the cache in sync with `settings://changed`.
 */
export function useSettingsEffects() {
  const { data: settings } = useSettings();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const osReduced = useOsPrefersReducedMotion();
  const setMotion = useUiStore((state) => state.setMotion);

  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void subscribe(EVENTS.SETTINGS_CHANGED, (payload) => {
      queryClient.setQueryData(queryKeys.settings, payload);
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [queryClient]);

  const languageSetting = settings?.language;
  useEffect(() => {
    if (languageSetting === undefined) return;
    const language = resolveLanguage(languageSetting);
    if (i18n.language !== language) void i18n.changeLanguage(language);
    document.documentElement.lang = language;
  }, [languageSetting, i18n]);

  const animationSetting = settings?.animations ?? "full";
  useEffect(() => {
    const motion = effectiveMotion(animationSetting, osReduced);
    document.documentElement.dataset.motion = motion;
    setMotion(motion);
  }, [animationSetting, osReduced, setMotion]);

  const appearance = settings?.appearance;
  const syncAppearance = useThemeStore((state) => state.syncAppearance);
  const animationsOn = effectiveMotion(animationSetting, osReduced) === "full";
  useEffect(() => {
    if (appearance === undefined) return;
    applyAppearance(appearance);
    syncAppearance(appearance, animationsOn);
  }, [appearance, animationsOn, syncAppearance]);
}
