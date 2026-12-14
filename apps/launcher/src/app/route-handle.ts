import type { ComponentType } from "react";
import { useMatches } from "react-router";

/**
 * Per-route layout options, set via the route's `handle`.
 * - `aside`: component for the contextual top of the right panel
 * - `hideAside`: hide the right panel completely (settings)
 */
export interface RouteHandle {
  aside?: ComponentType;
  hideAside?: boolean;
}

function isRouteHandle(value: unknown): value is RouteHandle {
  return typeof value === "object" && value !== null;
}

/** Merged handle of all matched routes; deeper routes win. */
export function useRouteHandle(): RouteHandle {
  const matches = useMatches();
  const merged: RouteHandle = {};
  for (const match of matches) {
    if (isRouteHandle(match.handle)) Object.assign(merged, match.handle);
  }
  return merged;
}
