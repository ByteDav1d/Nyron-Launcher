/*
 * Search inside the settings dialog: the field's text, a calmed-down query for filtering, and a
 * context so every section can ask whether it matches.
 */
import { createContext, useContext, useEffect, useState } from "react";

/** Typing pause before the filter follows the field. */
const SETTLE_MS = 150;

export const SettingsSearchContext = createContext("");

/** Current query (settled, trimmed, lower-case); empty while not searching. */
export function useSettingsSearch(): string {
  return useContext(SettingsSearchContext);
}

/** Case-insensitive "contains"; an empty query matches everything. */
export function fuzzyMatch(haystack: string, query: string): boolean {
  return query === "" || haystack.toLowerCase().includes(query.toLowerCase());
}

export interface SettingsSearch {
  /** Text in the field. */
  value: string;
  setValue: (value: string) => void;
  /** Query used for filtering. */
  query: string;
}

function useSettled(value: string, delayMs: number): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(value);
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);
  return settled;
}

export function useSettingsSearchState(): SettingsSearch {
  const [value, setValue] = useState("");
  const settled = useSettled(value, SETTLE_MS);
  return { value, setValue, query: settled.trim().toLowerCase() };
}
