# Geschützte Medien (Bilder, Logo, Animationen)

Stand 2026-12-18, auf Davids Wunsch: Animationen, Logo und Bilder sollen nicht einfach kopiert werden können.

## Was das bringt und was nicht

Ein Browser kann nur zeigen, was er vorher heruntergeladen hat. Ganz verhindern lässt sich Kopieren deshalb nie:
Wer die Entwicklerwerkzeuge des Browsers bedienen kann oder ein Bildschirmfoto macht, kommt an die Bilder. Die
Maßnahmen unten nehmen die einfachen Wege weg und machen gespeicherte Animationsdateien unbrauchbar. Rechtlich
geschützt sind die Werke über das Urheberrecht und die Lizenzseite, nicht über die Technik.

## Wo die Dateien liegen

- `resources/media/` liegt außerhalb des Web-Ordners `public/`. Apache liefert den Ordner nie direkt aus (Regel in
  der `.htaccess` im Projektordner).
- `resources/media/img/`: Logo der Kopf- und Fußzeile (`logo-96.png`), Pixel-Art der Startseite (`img/art/`),
  später Bildschirmfotos des Launchers (`img/screens/<funktion>.webp` oder `.png`).
- `resources/media/anim/*.bin`: alle Animationen, Objekte, Partikel und der Skin der Figur, komprimiert und
  verwürfelt von `tools/anim-assets.mjs` (siehe `animationen.md`).

## Wie sie ausgeliefert werden

PHP antwortet auf `/m/<version>/<pfad>` (`app/Core/Media.php`), aber nur Seiten dieser Website:

| Anfrage | Antwort |
|---|---|
| `<img>` auf einer Seite von nyronclient.com | Bild |
| Animationsskript dieser Website (`fetch`) | Datei |
| Adresse im Browser aufrufen, „Bild in neuem Tab öffnen“ | 404 |
| Einbinden auf einer anderen Website | 404, zusätzlich blockiert der Browser (`Cross-Origin-Resource-Policy: same-origin`) |
| Werkzeuge ohne Browser-Kopfzeilen (z. B. curl, Download-Programme) | 404 |
| alter Browser ohne Fetch-Metadaten | nur mit Verweis (`Referer`) von dieser Website |

Weitere Kopfzeilen: kein Zwischenspeichern bei fremden Servern (`private`), keine Aufnahme in Suchmaschinen
(`noindex, noimageindex`). Die Version im Pfad ändert sich mit jeder hochgeladenen Datei.

Auf den Seiten öffnet ein Rechtsklick auf Bilder und Animationen kein Kontextmenü, Ziehen ist abgeschaltet
(`boot.js`). Texte und Links behalten ihr normales Menü.

## Bewusst öffentlich

Diese Dateien bleiben unter `public/assets/img/`, weil fremde Dienste sie ohne Browser abrufen:

- `logo-48.png`, `logo-192.png`: Symbol im Browser-Tab, in Lesezeichen und in Suchergebnissen.
- `logo-512.png`: Logo in den strukturierten Daten für Suchmaschinen.
- `img/og/*`: Vorschaubilder für geteilte Links (Discord, WhatsApp und andere), sobald es sie gibt.

## Hochladen

Der Ordner `resources/` muss mit auf den Webspace, neben `app/`, `public/` und den anderen Ordnern.
