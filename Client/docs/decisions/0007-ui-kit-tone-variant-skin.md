# ADR 0007 – UI-Kit: Ton × Variante × Größe als CSS-Skin

**Status:** angenommen (15.12.2026, UI-Refresh Schritt 3)

## Kontext
Die Referenz berechnet Farben, Rahmen und Schatten jedes Bedienelements in JavaScript und setzt sie als
Inline-Styles (Hex-Werte mit angehängtem Alpha). Nyron erlaubt Farben nur als Tokens (Regel 3.4), der
Akzent ändert sich zur Laufzeit (ADR 0006) und die Referenz hat eine blaue Variante `info` (Regel 3.3:
keine blaue Farbwelt). Bestehende Aufrufe nutzten `variant="primary|secondary|danger"` und kleinere
Höhen (32/36/44 px).

## Entscheidung
- Ein gemeinsamer Skin in `styles/components.css` (Cascade-Layer `components`): Klassen `nyr-btn`,
  `nyr-card`, `nyr-field`, `nyr-badge`, `nyr-glass`, `nyr-toast`, `nyr-tab`. Die Komponenten setzen
  nur Datenattribute: `data-tone`, `data-variant`, `data-size`. Alle Farben sind `color-mix()` aus
  `--t` (Ton), also folgen sie dem Akzent ohne JavaScript.
- **Ton** (`accent`, `neutral`, `success`, `warning`, `danger`) ist von der **Variante** (`default`,
  `flat`, `3d`, `ghost`) getrennt. Die Referenz mischt beides in einem Namen. `info` entfällt: Hinweise
  nutzen den Akzent.
- Größen wie im Kit: 36/42/50/58/66 px. Bestehende Aufrufe wurden umgestellt (`primary` → Standard,
  `secondary` → `tone="neutral"`, `danger` → `tone="danger"`, `sm/md/lg` → `xs/sm/md`).
- Beschäftigte Buttons (`aria-busy`, z. B. mit Fortschritt) bleiben in voller Deckkraft; nur echt
  deaktivierte werden auf 50 % gedimmt.
- Die Galerie ist eine Dev-Route (`/dev/kit`). Release-Builds enthalten weder die Route noch den Chunk
  (`import.meta.env.DEV`-Zweig wird entfernt).

## Folgen
Neue Bedienelemente kommen ohne eigene Farblogik aus: Klasse plus Attribute genügen. Utilities
(`size-7`, `w-80` …) überschreiben den Skin, weil die Utility-Schicht nach `components` kommt.
