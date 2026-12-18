# Quellen für die Rechtstexte

Recherche am 2026-12-18. Die Texte in `content/legal/` sind **Entwürfe** und brauchen eine Prüfung durch
Fachleute (D2), bevor sie freigegeben werden.

## Aufsichtsbehörde (Datenschutz, Art. 77 DSGVO)

- Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW),
  Kavalleriestraße 2-4, 40213 Düsseldorf; Postfach 20 04 44, 40102 Düsseldorf; Tel. 0211 38424-0,
  poststelle@ldi.nrw.de. Zuständig wegen des Sitzes in Sankt Augustin (NRW).
- Quellen: Informationsblatt auf ldi.nrw.de, Behördenverzeichnis auf datarequests.org.

## OS-Plattform (Online-Streitbeilegung)

- Die EU-Plattform wurde zum 20.07.2025 eingestellt (Verordnung (EU) 2024/3228). Der frühere Pflichtlink im
  Impressum entfällt und wird **nicht** eingebaut.
- Quellen: Hinweise der IHKs (ihk.de), e-recht24, Europäisches Verbraucherzentrum (evz.de).
- Offen für die Prüfung: Pflichten nach dem Verbraucherstreitbeilegungsgesetz (VSBG) bei Verbraucherverträgen.

## Hoster

- Keyweb AG, Neuwerkstraße 45/46, 99084 Erfurt, HRB 112403, Amtsgericht Jena.
- Quellen: keyweb.de (Hilfe und Kontakt), Handelsregister (online-handelsregister).
- Offen: Abschluss des AV-Vertrags und Speicherdauer der Server-Logs (USER_ACTIONS W1-2).

## Microsoft (Anmeldung im Launcher)

- Microsoft nimmt laut eigener Datenschutzerklärung am EU-US Data Privacy Framework teil
  (microsoft.com/privacy, Seite „microsoft-data-privacy-framework-covered-entities“). Die offizielle Liste auf
  dataprivacyframework.gov wurde nicht geprüft. Die Datenschutzerklärung erwähnt das bewusst nicht, weil die
  Verbindungen des Launchers direkt vom PC des Nutzers ausgehen und Nyron keine Daten an Microsoft übermittelt.

## Rechtsgrundlagen in den Texten

- DSGVO Art. 6 Abs. 1 lit. b und f, Art. 7 Abs. 3, Art. 15 bis 18, 20, 21, 28, 77.
- TDDDG § 25 Abs. 2 Nr. 2 (unbedingt erforderliche Speicherung: Sitzungscookie, Sitzungsspeicher).
- Haftungsklausel der Nutzungsbedingungen: übliche Formulierung nach deutschem Recht (Vorsatz, grobe
  Fahrlässigkeit, Leben/Körper/Gesundheit, Produkthaftung, Kardinalpflichten).

## Launcher (Fakten aus dem Launcher-Repository, nur gelesen)

- Hosts, die der Launcher kontaktiert: Microsoft/Xbox (login.microsoftonline.com, user.auth.xboxlive.com,
  xsts.auth.xboxlive.com), Minecraft-Dienste (api.minecraftservices.com, textures.minecraft.net), Mojang
  (piston-meta.mojang.com, launchermeta.mojang.com, libraries.minecraft.net, resources.download.minecraft.net),
  Modrinth (api.modrinth.com, cdn.modrinth.com), CurseForge (api.curseforge.com, edge.forgecdn.net), Loader
  (maven.neoforged.net, maven.minecraftforge.net, files.minecraftforge.net, meta.fabricmc.net,
  maven.fabricmc.net, meta.quiltmc.org).
- Keine Telemetrie (Projektregel), Tokens mit DPAPI verschlüsselt, Datenordner `%APPDATA%\NyronClient`.
- Installer liefert `licenses/LICENSE.txt`, `licenses/NOTICE.md`, `licenses/OFL-Silkscreen.txt`,
  `licenses/OFL-Monocraft.txt` mit (`apps/launcher/src-tauri/tauri.conf.json`).
