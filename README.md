# Nyron Client

**English** · [Deutsch](#deutsch)

Nyron Client is a free launcher for Minecraft: Java Edition on Windows 10/11, built with Tauri 2,
Rust and React. It is free of charge but proprietary: see [LICENSE](LICENSE).

> NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.

**Status:** early development. The user interface, settings and a read-only Modrinth search are in
place. Microsoft sign-in is being built now; launching the game follows after that
([roadmap](docs/ROADMAP.md), in German).

### Microsoft sign-in

The sign-in is being built under these rules:

- Players sign in with their own Microsoft account using the OAuth 2.0 device code flow. The
  launcher exchanges the result for Xbox Live and XSTS tokens, signs in to Minecraft services,
  checks game ownership and loads the player profile.
- There is no offline or cracked mode. Without a valid Minecraft license you cannot play.
- Game files are downloaded only from Mojang's official servers.
- Tokens never leave the launcher's Rust process except to Microsoft, Xbox and Minecraft
  endpoints. They are stored encrypted with Windows DPAPI and are never written to logs.

Build instructions and project documents are in German, see below.

## Deutsch

Launcher für Minecraft: Java Edition unter Windows 10/11 – Tauri 2, Rust und React. Kostenlos, aber
nicht quelloffen: siehe [LICENSE](LICENSE).

> KEIN OFFIZIELLES MINECRAFT-PRODUKT. NICHT VON MOJANG ODER MICROSOFT GENEHMIGT ODER MIT MOJANG ODER
> MICROSOFT VERBUNDEN.

**Stand:** Fundament und Oberfläche fertig, als Nächstes die Microsoft-Anmeldung (Phase 1) – siehe
[`docs/STATUS.md`](docs/STATUS.md) und [`docs/ROADMAP.md`](docs/ROADMAP.md).

### Bauen

Voraussetzungen und Einrichtung: [`docs/SETUP.md`](docs/SETUP.md).

```powershell
pnpm install
pnpm dev            # Entwicklungsmodus
pnpm check          # alle Qualitäts-Gates
pnpm tauri build    # Release-Build + NSIS-Installer
.\rebuild.bat       # dasselbe mit Menü: [1] nur Geändertes, [2] alles neu
```

Der Installer liegt danach unter `target/release/bundle/nsis/`.

### Struktur und Regeln

Einstieg für Mitwirkende (Menschen wie KI-Sessions): [`AGENTS.md`](AGENTS.md).
