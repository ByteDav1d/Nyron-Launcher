# Nyron Client

**English** · [Deutsch](#deutsch)

Nyron Client is a free launcher for Minecraft: Java Edition on Windows 10/11, built with Tauri 2,
Rust and React. It is free of charge but proprietary: see [LICENSE](LICENSE).

> NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.

**Status:** early development. Microsoft sign-in (browser with PKCE, device code as fallback), profiles,
installing and launching the game, and installing mods from Modrinth and CurseForge are wired up
and waiting for acceptance ([roadmap](docs/ROADMAP.md), in German).

### Microsoft sign-in

The sign-in follows these rules:

- Players sign in with their own Microsoft account in the browser (OAuth 2.0 with PKCE) or with a device code. The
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

**Stand:** Anmeldung, Profile, Spielstart und Mod-Installation verdrahtet, Abnahme der Phasen 1 und 2 offen – siehe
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
