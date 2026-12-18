# Notice

Nyron Client is free of charge but proprietary: see `LICENSE` (German terms binding, English
translation included). The third-party components below remain under their own licences; the
installer ships their licence texts in the `licenses` folder.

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

## Libraries

The launcher is built on open-source libraries under permissive licences (MIT, Apache-2.0, BSD,
ISC, Zlib, MPL-2.0, Unicode and others; checked with `cargo deny`). Their own licences apply to
them.
