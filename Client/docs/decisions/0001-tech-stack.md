# ADR 0001 – Tech-Stack: Tauri 2 + Rust + React

**Status:** angenommen (Phase 0, 14.12.2026)

## Kontext
Windows-Launcher mit anspruchsvoller Optik (Glow, animiertes Perspektiv-Gitter, 3D-Skin per WebGL)
und sicherheitskritischer Logik (Auth-Tokens, Downloads, Prozesse, Dateisystem).

## Entscheidung
- **Tauri 2.13** (WebView2) als Hülle, gesamte Logik in **Rust** (Edition 2024): `nyron-core`
  ohne Tauri-Abhängigkeit, dünne Tauri-Schicht in `apps/launcher/src-tauri`.
- **Frontend:** React 19, TypeScript 6.0 (strict), Vite 8, Tailwind CSS 4, React Router 8
  (Hash-Routing), TanStack Query 5, Zustand 5, Radix UI, lucide-react, i18next, skinview3d.
- **HTTP:** reqwest 0.13 mit rustls (kein OpenSSL/native-tls, per `cargo-deny` gesperrt).
- **IPC-Typen:** ts-rs statt tauri-specta (siehe ADR 0003).
- **Zeit:** `time` (nicht `chrono`).

## Alternativen
- Reine Rust-GUI (egui, iced, Slint): Optik deutlich aufwendiger, 3D-Skin schwierig.
- Electron: viel größer und speicherhungriger, Logik in JS.
- Tauri 3 (Alpha): nicht stabil – bewusst nicht verwendet.

## Folgen
Kleine Installer (~ wenige MB, WebView2 vom System), Logik testbar ohne UI, zwei Toolchains
(Rust + Node/pnpm) in Entwicklung und CI.
