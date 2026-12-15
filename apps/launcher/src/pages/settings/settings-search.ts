/*
 * Search inside the settings dialog.
 * Adapted from the NoRisk Client launcher (src/components/ui/settings/SettingsSearchContext.tsx
 * and settings-shell-model.ts, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { createContext, useContext, useEffect, useState } from "react";

const SEARCH_DEBOUNCE_MS = 150;

export const SettingsSearchContext = createContext("");

/** Current (debounced, lower-case) query; empty when not searching. */
export function useSettingsSearch(): string {
  return useContext(SettingsSearchContext);
}

export function fuzzyMatch(haystack: string, query: string): boolean {
  if (!query) return true;
  return haystack.toLowerCase().includes(query.toLowerCase());
}

export interface SettingsSearch {
  value: string;
  setValue: (value: string) => void;
  query: string;
}

export function useSettingsSearchState(): SettingsSearch {
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(value);
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(id);
    };
  }, [value]);
  return { value, setValue, query: debounced.trim().toLowerCase() };
}
