# ADR 0011 – Eigene Pixel-Art mit dem Skin des Gründers

**Status:** angenommen (16.12.2026, ausdrückliche Entscheidung des Nutzers)

## Kontext
Die Spielen-Seite wirkte leer. Der Nutzer wünschte sich eigene, gepixelte Bilder wie in der
Referenz – und zwar so, dass **jede Figur den Skin des Gründers trägt**: „ByteDav1d“ ist das
eigene Minecraft-Konto des Nutzers, des Gründers von Nyron. Die Referenz-Screenshots wurden mit genau diesem Konto aufgenommen, deshalb
standen Name und Skin bisher auf der Verbotsliste von `PROJECT_BRIEF` 3.3.

Gleichzeitig gelten weiter: keine erfundenen News/Banner/Events/Emotes (3.1), die Shop-/Event-Banner
der Referenz werden nicht nachgebaut (9.4), keine Mojang-Assets (3.6), erster Start ausgeloggt (3.2).

## Entscheidung
1. **Ausnahme von Regel 3.3 für „ByteDav1d“ und dessen Skin** – erlaubt in:
   - Nyrons eigener Pixel-Art (`tools/pixel-art/`, `apps/launcher/src/assets/art/`),
   - dem Skill `.claude/skills/byte-nyron-pixel-art/` und dieser Doku.
   Alle anderen Begriffe der Verbotsliste (Name des Fremd-Launchers, Motiv-Titel der Referenz,
   Servernamen …) bleiben verboten.
2. **Nicht erlaubt bleibt:** das Gründer-Konto als Vorgabe- oder Demo-Konto, der Gründer-Skin
   anstelle der neutralen Silhouette, in Kontolisten, Anmeldedialogen oder irgendwo, wo Daten des
   angemeldeten Nutzers stehen. Die Kunst ist Markengrafik, kein Kontozustand; Regel 3.2 gilt unverändert.
   Ebenso nicht erlaubt: der Name in Texten der Oberfläche (Bildunterschriften, Alternativtexte) –
   die Bilder geben keine Credits (Entscheidung des Nutzers, 16.12.2026).
3. **Bilder werden gerendert, nicht gemalt:** `tools/pixel-art` (eigener Code, keine
   Fremd-Abhängigkeiten) baut Szenen aus dem Skin per Software-Renderer. Der Skin kommt über Mojangs
   öffentliche Profil-API (`pnpm art:skin`) und liegt als Quelldatei in `tools/pixel-art/skins/`.
4. **Nur ehrliche Inhalte:** Die Bilder enthalten keinen Text; Titel/Untertitel kommen aus i18n
   und sind Grüße oder Willkommen („Frohe Feiertage – und ein gutes neues Jahr“, „Willkommen bei
   Nyron – Schön, dass du da bist“). Weder Bild noch Text nennen jemanden: keine Credits,
   Signaturen, Wasserzeichen oder Namensschilder. Welche Bilder erscheinen, hängt nur vom Datum ab (Feiertage 1.12.–6.1., sonst
   Willkommen). Keine Kollektionen, Emotes, Gewinnspiele oder Angebote.
5. **Optik:** Hintergrund auf 2-CSS-px-Raster mit Dithering, Figur auf 1-CSS-px-Raster mit Kontur
   und Lichtsaum, Farben aus der Nyron-Palette (Lila, keine blaue Welt). Anzeige exakt in
   CSS-Größe mit `image-rendering: pixelated`; Schneefall als CSS-Ebene, folgt der
   Bewegungs-Einstellung (`data-motion`, `.motion-ambient`).

## Folgen
- Die Begriffssuche aus `AGENTS.md` findet „ByteDav1d“ in den oben genannten Dateien – das ist
  erlaubt. Treffer anderswo sind weiterhin Fehler.
- Ändert sich der Skin des Gründers: `pnpm art:skin`, dann `pnpm art` – alle Bilder ziehen nach.
- Hinweis: Der aktuelle Skin trägt auf der Hose ein kleines Katzenmotiv, das an eine fremde Marke
  erinnert. Vor einer öffentlichen Veröffentlichung sollte geprüft werden, ob dafür ein Skin
  ohne fremde Figuren verwendet wird.
