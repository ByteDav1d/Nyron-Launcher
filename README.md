# Nyron Client

Launcher für Minecraft: Java Edition unter Windows 10/11 – Tauri 2, Rust und React.

> KEIN OFFIZIELLES MINECRAFT-PRODUKT. NICHT VON MOJANG ODER MICROSOFT GENEHMIGT ODER MIT MOJANG ODER
> MICROSOFT VERBUNDEN.

**Stand:** Phase 0 (Fundament) – siehe [`docs/STATUS.md`](docs/STATUS.md) und [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Bauen

Voraussetzungen und Einrichtung: [`docs/SETUP.md`](docs/SETUP.md).

```powershell
pnpm install
pnpm dev            # Entwicklungsmodus
pnpm check          # alle Qualitäts-Gates
pnpm tauri build    # Release-Build + NSIS-Installer
```

Der Installer liegt danach unter `target/release/bundle/nsis/`.

## Struktur und Regeln

Einstieg für Mitwirkende (Menschen wie KI-Sessions): [`AGENTS.md`](AGENTS.md).
