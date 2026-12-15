import { createHashRouter, Navigate } from "react-router";

import { AppShell } from "@/components/layout/AppShell";
import { ContentAside } from "@/pages/content/ContentAside";
import { ContentPage } from "@/pages/content/ContentPage";
import { CapesPage } from "@/pages/library/CapesPage";
import { CapesAside, SkinsAside } from "@/pages/library/LibraryAsides";
import { ScreenshotsPage } from "@/pages/library/ScreenshotsPage";
import { SkinsPage } from "@/pages/library/SkinsPage";
import { PlayAside } from "@/pages/play/PlayAside";
import { PlayPage } from "@/pages/play/PlayPage";
import { ProfileDetailPage } from "@/pages/profiles/ProfileDetailPage";
import { ProfilesAside } from "@/pages/profiles/ProfilesAside";
import { ProfilesPage } from "@/pages/profiles/ProfilesPage";
import { AboutSection } from "@/pages/settings/AboutSection";
import { AdvancedSection } from "@/pages/settings/AdvancedSection";
import { AppearanceSection } from "@/pages/settings/AppearanceSection";
import { GeneralSection } from "@/pages/settings/GeneralSection";
import { SettingsLayout } from "@/pages/settings/SettingsLayout";
import { StorageSection } from "@/pages/settings/StorageSection";

import type { RouteHandle } from "./route-handle";
import { RouteError } from "./RouteError";

const handle = (value: RouteHandle) => value;

/** Hash router: works from the bundled `tauri://` origin without server-side routing. */
export const router = createHashRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <PlayPage />, handle: handle({ aside: PlayAside }) },
      { path: "profiles", element: <ProfilesPage />, handle: handle({ aside: ProfilesAside }) },
      { path: "profiles/:id", element: <ProfileDetailPage /> },
      { path: "content", element: <ContentPage />, handle: handle({ aside: ContentAside }) },
      { path: "skins", element: <SkinsPage />, handle: handle({ aside: SkinsAside }) },
      { path: "capes", element: <CapesPage />, handle: handle({ aside: CapesAside }) },
      { path: "screenshots", element: <ScreenshotsPage /> },
      {
        path: "settings",
        element: <SettingsLayout />,
        handle: handle({ hideAside: true }),
        children: [
          { index: true, element: <Navigate to="general" replace /> },
          { path: "general", element: <GeneralSection /> },
          { path: "appearance", element: <AppearanceSection /> },
          { path: "storage", element: <StorageSection /> },
          { path: "advanced", element: <AdvancedSection /> },
          { path: "about", element: <AboutSection /> },
          { path: "*", element: <Navigate to="general" replace /> },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
