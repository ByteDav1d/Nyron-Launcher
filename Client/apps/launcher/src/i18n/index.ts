/**
 * i18n setup: German and English, bundled (no network). The active language follows the
 * settings; "system" resolves from the WebView's language (= Windows display language).
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import type { Language } from "@/lib/ipc/bindings";

import deAuth from "./de/auth.json";
import deCommon from "./de/common.json";
import deContent from "./de/content.json";
import deErrors from "./de/errors.json";
import deLibrary from "./de/library.json";
import dePlay from "./de/play.json";
import deProfiles from "./de/profiles.json";
import deSettings from "./de/settings.json";
import enAuth from "./en/auth.json";
import enCommon from "./en/common.json";
import enContent from "./en/content.json";
import enErrors from "./en/errors.json";
import enLibrary from "./en/library.json";
import enPlay from "./en/play.json";
import enProfiles from "./en/profiles.json";
import enSettings from "./en/settings.json";

export const SUPPORTED_LANGUAGES = ["de", "en"] as const;
export type UiLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const resources = {
  de: {
    common: deCommon,
    play: dePlay,
    profiles: deProfiles,
    content: deContent,
    library: deLibrary,
    settings: deSettings,
    auth: deAuth,
    errors: deErrors,
  },
  en: {
    common: enCommon,
    play: enPlay,
    profiles: enProfiles,
    content: enContent,
    library: enLibrary,
    settings: enSettings,
    auth: enAuth,
    errors: enErrors,
  },
} as const;

/** Maps a BCP-47 tag like "de-AT" to a supported UI language (English for everything else). */
export function languageFromLocale(locale: string | undefined): UiLanguage {
  return locale?.toLowerCase().startsWith("de") ? "de" : "en";
}

/** Resolves the settings value to a concrete UI language. */
export function resolveLanguage(setting: Language, systemLocale?: string): UiLanguage {
  if (setting === "system") {
    return languageFromLocale(systemLocale ?? globalThis.navigator.language);
  }
  return setting;
}

void i18n.use(initReactI18next).init({
  resources,
  lng: languageFromLocale(globalThis.navigator.language),
  fallbackLng: "en",
  supportedLngs: SUPPORTED_LANGUAGES,
  defaultNS: "common",
  ns: Object.keys(resources.de),
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
