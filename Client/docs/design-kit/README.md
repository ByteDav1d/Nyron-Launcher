# Design-Kit: Referenz-Launcher → Nyron Client

Dieses Kit ist die „Übergabe“ des Designs an eine KI-Session in deinem Projekt `NyronClient`.

| Datei / Ordner | Zweck |
|---|---|
| `NYRON-DESIGN-PROMPT.md` | **Der Prompt.** Alles ab der Linie in eine neue Session kopieren. Enthält Auftrag, Regeln, 11 Umsetzungsschritte, Backend-Naht, Abnahme. |
| `DESIGN-SPEC.md` | Die Beschreibung: Maße, Farben-Logik, Animationen, Seiten, Zustände (ein-/ausgeloggt), Komponenten, Datenvertrag. Aus dem echten Quellcode abgeleitet. |
| ~~`reference-source/`~~ | Gelöscht am 18.12.2026 (ADR 0012): Nyron übernimmt keinen Code der Referenz mehr. Das Kit ist damit nur noch Beschreibung; maßgeblich für neue Arbeit ist `docs/DESIGN_SYSTEM.md`. |

## So benutzt du es
1. Ordner `design-kit` nach `C:\Users\david\Desktop\Projects\NyronClient\Client\docs\design-kit` kopieren
   (oder daneben legen und den Pfad im Prompt anpassen).
2. Neue Session in `NyronClient` starten, `NYRON-DESIGN-PROMPT.md` einfügen.
3. Die KI arbeitet in Schritten und wartet jeweils auf deine Freigabe.

## Warum Spec + Quellcode statt nur Quellcode
Der Referenz-Launcher hat 400+ Komponenten, ein eigenes Backend und Marken-Inhalte. Das Design steckt in wenigen
Dutzend Dateien; die Spec sagt, welche Werte zählen, der Quellcode liefert die Details. Zusammen kann auch ein
starkes Modell das Design nachbauen, ohne zu raten.

## Rechtliches (kurz)
Der Quellcode der Referenz ist GPL-3.0; der Ordner `reference-source/` ist seit dem Lizenzwechsel gelöscht
(ADR 0012). Nyron ist proprietäre Freeware: kein Code der Referenz, weder kopiert noch portiert. Marke, Logos, Schriften, Skins und Texte des Referenz-Launchers nicht übernehmen.
