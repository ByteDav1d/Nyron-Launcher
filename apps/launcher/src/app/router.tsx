import { createHashRouter, Navigate } from "react-router";

import { AppShell } from "@/components/layout/AppShell";

import type { RouteHandle } from "./route-handle";
import { RouteError } from "./RouteError";

const handle = (value: RouteHandle) => value;

/**
 * Hash router: works from the bundled `tauri://` origin without server-side routing.
 * Every page is a lazy route: its code (and e.g. three.js for the skin viewer) loads on first
 * visit, which keeps the start bundle small (the first page chunk is local and loads in a few
 * milliseconds before the shell appears).
 */
export const router = createHashRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    hydrateFallbackElement: null,
    children: [
      {
        index: true,
        handle: handle({ backdrop: "grid" }),
        lazy: async () => ({ Component: (await import("@/pages/play/PlayPage")).PlayPage }),
      },
      {
        path: "profiles",
        lazy: async () => ({
          Component: (await import("@/pages/profiles/ProfilesPage")).ProfilesPage,
        }),
      },
      {
        path: "profiles/:id",
        lazy: async () => ({
          Component: (await import("@/pages/profiles/ProfileDetailPage")).ProfileDetailPage,
        }),
      },
      {
        path: "content",
        lazy: async () => ({
          Component: (await import("@/pages/content/ContentPage")).ContentPage,
        }),
      },
      {
        path: "skins",
        lazy: async () => ({ Component: (await import("@/pages/library/SkinsPage")).SkinsPage }),
      },
      {
        path: "capes",
        lazy: async () => ({ Component: (await import("@/pages/library/CapesPage")).CapesPage }),
      },
      {
        path: "screenshots",
        lazy: async () => ({
          Component: (await import("@/pages/library/ScreenshotsPage")).ScreenshotsPage,
        }),
      },
      {
        path: "settings",
        handle: handle({ hideRail: true }),
        lazy: async () => ({
          Component: (await import("@/pages/settings/SettingsLayout")).SettingsLayout,
        }),
        children: [
          { index: true, element: <Navigate to="general" replace /> },
          {
            path: "general",
            lazy: async () => ({
              Component: (await import("@/pages/settings/GeneralSection")).GeneralSection,
            }),
          },
          {
            path: "appearance",
            lazy: async () => ({
              Component: (await import("@/pages/settings/AppearanceSection")).AppearanceSection,
            }),
          },
          {
            path: "storage",
            lazy: async () => ({
              Component: (await import("@/pages/settings/StorageSection")).StorageSection,
            }),
          },
          {
            path: "advanced",
            lazy: async () => ({
              Component: (await import("@/pages/settings/AdvancedSection")).AdvancedSection,
            }),
          },
          {
            path: "about",
            lazy: async () => ({
              Component: (await import("@/pages/settings/AboutSection")).AboutSection,
            }),
          },
          { path: "*", element: <Navigate to="general" replace /> },
        ],
      },
      // The UI kit gallery is a development tool: release builds drop the route and its chunk.
      ...(import.meta.env.DEV
        ? [
            {
              path: "dev/kit",
              handle: handle({ hideRail: true }),
              lazy: async () => ({
                Component: (await import("@/pages/dev/KitGalleryPage")).KitGalleryPage,
              }),
            },
          ]
        : []),
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
