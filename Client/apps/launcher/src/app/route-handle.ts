import { useMatches } from "react-router";

/**
 * Per-route layout options, set via the route's `handle`.
 * - `hideRail`: no rail on the right, the page gets the full width (dev gallery)
 * - `backdrop`: effect drawn under the page (`grid`: perspective grid of the play page)
 * Pages put their contextual rail content in via `<RailPanel>`.
 */
export interface RouteHandle {
  hideRail?: boolean;
  backdrop?: "grid";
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
