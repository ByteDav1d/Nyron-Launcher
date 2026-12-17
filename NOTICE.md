# Notice

Nyron Client is licensed under the GNU General Public License, version 3 only (see `LICENSE`).

## Third-party source code

Parts of `crates/nyron-loaders/src/forge/` (Forge/NeoForge installer handling and processor
argument parsing) are adapted from the NoRisk Client launcher:

- Project: <https://github.com/NoRiskClient/noriskclient-launcher>
- License: GPL-3.0
- Changes: rewritten for Nyron's crate structure, error types, download engine and task progress;
  loader versions are stored as `inheritsFrom` profiles; launcher-specific services removed.

The launcher user interface (`apps/launcher/src`: shell, UI kit, play, profiles, mods, skins and
capes pages, theme store, styles) is adapted from the same project:

- Project: <https://github.com/NoRiskClient/noriskclient-launcher>
- License: GPL-3.0
- Changes: ported to Nyron's data layer, feature flags and i18n; GSAP animations replaced by the
  Web Animations API; fonts replaced; services of that project (news, friends, servers, cosmetics,
  advertising) removed. Every adapted file names its origin in its header.

No names, logos, artwork or other brand assets of that project are used in Nyron Client.

## Fonts and icons

- Silkscreen – Jason Kottke, SIL Open Font License 1.1 (via `@fontsource/silkscreen`)
- Monocraft – Idrees Hassan, SIL Open Font License 1.1 (via `@fontsource/monocraft`)
- JetBrains Mono – JetBrains, SIL Open Font License 1.1
- Solar icons – 480 Design, CC BY 4.0
- Pixel Icons – HackerNoon, CC BY 4.0
- SVG Spinners – Utkarsh Verma, MIT

Icons are bundled at build time through Iconify (`@iconify/react`, MIT); nothing is fetched at
runtime.

The browser page after the Microsoft sign-in embeds the latin subsets of Silkscreen and Monocraft
(`apps/launcher/src-tauri/assets/fonts/`, license texts next to the files).
