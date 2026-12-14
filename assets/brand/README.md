# Markenassets (Quelle der Wahrheit)

| Datei | Variante | Verwendung |
|---|---|---|
| `nyron-logo-light-lines.png` | Logo-Variante B – **helle Innenlinien**, 1024 × 1024, PNG mit Alpha | In-App-Logo (Sidebar, Login-Dialog, Über-Seite). **Vorläufig auch App-Icon**, siehe unten. |
| `nyron-logo-dark-lines.png` | Logo-Variante A – **dunkle Innenlinien** | **Fehlt noch.** Soll das App-Icon werden (EXE, Taskleiste, Installer). |

## Abgeleitete Dateien

- `apps/launcher/src-tauri/icons/*` – generiert mit
  `pnpm tauri icon ../../assets/brand/<datei>.png -o src-tauri/icons` (aus `apps/launcher`).
  Nicht benötigte Plattformen (Android, iOS, macOS, Windows-Store-Kacheln) werden danach gelöscht.
- `apps/launcher/src/assets/brand/nyron-logo.png` – 256-px-Fassung des In-App-Logos
  (= `icons/128x128@2x.png`), damit das Frontend nicht das 1024-px-Original lädt.

## Offene Punkte

- Bei der ersten Session wurde nur **eine** Logodatei geliefert (helle Innenlinien). Sobald
  Variante A vorliegt: als `nyron-logo-dark-lines.png` hier ablegen und die Icons neu generieren.
- Lesbarkeit in Kleinformaten (16/24/32/48 px): Der weiche Glow lässt das Logo bei 16 und 24 px
  verschwimmen; bei 32 px ist es erkennbar, aber weich. Vorschlag: eine **vereinfachte
  Kleinformat-Variante ohne Glow** (nur Sechseck + „N“, kräftigere Linien) für 16–32 px.
  Das Logo wird nicht eigenmächtig neu gezeichnet.

## Regeln

Logos niemals verzerren, umfärben oder mit Minecraft-Grafiken kombinieren.
