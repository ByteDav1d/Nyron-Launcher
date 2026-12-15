/** Central route paths – never hard-code paths elsewhere. */
export const ROUTES = {
  play: "/",
  profiles: "/profiles",
  profileDetail: (id: string) => `/profiles/${encodeURIComponent(id)}`,
  content: "/content",
  skins: "/skins",
  capes: "/capes",
  screenshots: "/screenshots",
  settings: "/settings",
  settingsSection: (section: string) => `/settings/${section}`,
  /** UI kit gallery – the route only exists in development builds. */
  devKit: "/dev/kit",
} as const;

export type MainNavKey = "play" | "profiles" | "content" | "skins" | "capes";

/** Sidebar order; index + 1 is the Ctrl+<n> shortcut. */
export const MAIN_NAV: readonly { key: MainNavKey; path: string }[] = [
  { key: "play", path: ROUTES.play },
  { key: "profiles", path: ROUTES.profiles },
  { key: "content", path: ROUTES.content },
  { key: "skins", path: ROUTES.skins },
  { key: "capes", path: ROUTES.capes },
];
