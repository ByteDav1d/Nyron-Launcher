# Texte und Freigaben

Alle Aussagen auf der Website kommen aus drei Quellen. Ohne Freigabe sind sie nur lokal sichtbar
(`content.show_drafts` in der Entwicklung, gestrichelt gelb markiert) und live ausgeblendet.

| Quelle | Inhalt | Freigabe |
|---|---|---|
| `content/claims.php` | Aussagen über den Launcher (Hero-Unterzeile, Eckdaten, Funktionen, Sicherheit) mit Herkunftsnachweis | `status` auf `approved` |
| `content/help/faq.php` | 13 FAQ-Einträge | `status` je Eintrag |
| `content/help/{de,en}/*.md` | Hilfe-Artikel | `status: approved` im Kopf |
| `content/legal/{de,en}/*.md` | Datenschutz, Nutzungsbedingungen, Lizenzen | `status: approved` und `approved: JJJJ-MM-TT` |
| `content/legal/imprint.php` | Impressum | `status` und `approved_at` |

## Hero-Überschrift (D11)

| Vorschlag | Deutsch | Englisch | eingebaut |
|---|---|---|---|
| A | „Minecraft: Java Edition“ / „mit Nyron starten.“ | „Minecraft: Java Edition“ / „launched with Nyron.“ | **ja** |
| B | „Jede Version“ / „in ihrem eigenen Profil.“ | „Every version“ / „in its own profile.“ | |
| C | „Mods, Profile und Konten“ / „an einem Ort.“ | „Mods, profiles and accounts“ / „in one place.“ | |

Wechsel: Schlüssel `home.hero_1` und `home.hero_2` in `lang/de.php` und `lang/en.php`.

## Bewusst nicht behauptet

- „kostenlos“ (D3), „Open Source“/„Quellcode offen“ (D4), Fabric/Quilt (Launcher Phase 3 offen), Modpacks.
- CurseForge steht als Entwurf drin (siehe USER_ACTIONS W1-3).
