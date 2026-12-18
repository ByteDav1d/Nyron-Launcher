# Microsoft-Anmeldung und Minecraft-Dienste

Code: `crates/nyron-auth` (`oauth.rs`, `loopback.rs`, `services.rs`, `flow.rs`, `store.rs`), Rückkehrseite
`apps/launcher/src-tauri/src/sign_in_page.rs`.
Geprüft am **15.12.2026** gegen
[Microsoft Learn – Auth Code Flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow),
[Redirect-URI-Regeln](https://learn.microsoft.com/en-us/entra/identity-platform/reply-url),
[Device Code Flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code)
und [minecraft.wiki – Microsoft authentication](https://minecraft.wiki/w/Microsoft_authentication).
Live geprüft: Gerätecode-Anfrage mit der echten Client-ID (Antwort 200, `expires_in` 900, `interval` 5);
Anmeldeseite mit `redirect_uri=http://localhost:<Port>`: am 15.12.2026 „redirect_uri is not valid“ (Eintrag
fehlte), am 16.12.2026 nach dem Eintrag in Azure **angenommen** – mit zwei verschiedenen Ports.
`http://localhost:<Port>/callback` wird abgelehnt (Pfad muss exakt passen).

## Voraussetzung
- Eigene Azure-App, öffentlicher Client, **kein** Geheimnis, „Öffentliche Clientflows zulassen“ = Ja,
  Kontotyp „Nur persönliche Microsoft-Konten“. Client-ID aus `NYRON_MSA_CLIENT_ID` (Build-Zeit, `.env`).
- Ohne Mojang-Freigabe (`https://aka.ms/mce-reviewappid`) antwortet `login_with_xbox` mit **403**
  → `AuthError::NotApproved` → Dialog „noch nicht freigeschaltet“. Alles davor funktioniert schon.
- Für die Browser-Anmeldung (Auth-Code + PKCE) muss in Azure unter **Authentifizierung → Plattform
  hinzufügen → Mobile und Desktopanwendungen** die benutzerdefinierte Umleitungs-URI `http://localhost`
  eingetragen sein (genau so: `http`, ohne Port, ohne Pfad, ohne Schrägstrich am Ende). Für den
  Gerätecode nicht nötig. Fehlt sie, zeigt Microsoft im Browser „redirect_uri is not valid“; der Dialog
  bietet dann „Stattdessen Code verwenden“ an.

## Browser-Anmeldung (primär) – Umleitungs-URI
Ergebnis der Prüfung, die PROJECT_BRIEF 10.1.2 verlangt:
- Bei `localhost`-Umleitungen ignoriert Entra den **Port**: Eine Registrierung `http://localhost` deckt
  jeden zufälligen Port ab. Der **Pfad** muss dagegen exakt passen. Darum lautet die `redirect_uri`
  `http://localhost:<Port>` ohne Pfad (nicht `/callback` wie im Brief skizziert).
- `http://127.0.0.1` lässt sich im Portal nicht eintragen (nur über das Manifest), und ob dort der Port
  ignoriert wird, ist nicht dokumentiert. `[::1]` wird nicht unterstützt. Also: `localhost`.
- Browser lösen `localhost` zu `127.0.0.1` **oder** `::1` auf. Der Empfänger lauscht deshalb auf
  `127.0.0.1:<Port>` und – wenn der PC IPv6 hat – auf `[::1]:<Port>` mit demselben Port. Beides ist
  Loopback: keine Firewall-Abfrage, von außen nicht erreichbar.

| Schritt | Anfrage | Ergebnis |
|---|---|---|
| B1 | Browser öffnet `GET …/consumers/oauth2/v2.0/authorize` mit `client_id`, `response_type=code`, `redirect_uri`, `response_mode=query`, `scope`, `state` (16 Zufallsbytes), `code_challenge` (S256 eines 32-Byte-Verifiers), `code_challenge_method=S256`, `prompt=select_account` | Umleitung auf `http://localhost:<Port>/?code=…&state=…` bzw. `?error=…&state=…` |
| B2 | `POST …/token` (Form: `grant_type=authorization_code`, `client_id`, `code`, `redirect_uri`, `code_verifier`, `scope`) – ohne `Origin`-Header, ohne Geheimnis | wie 1b |
| danach | Schritte 2–6 wie beim Gerätecode | |

Regeln des Empfängers (`loopback.rs`): nur `GET /`; Anfragen ohne passenden `state` (alter Tab,
fremde Seite) bekommen die Fehlerseite und werden sonst ignoriert; doppelte Parameter sind ungültig;
Kopf höchstens 16 KiB, 10 s pro Verbindung; Zeitlimit 5 Minuten (`BROWSER_TIMEOUT`); Abbrechen jederzeit.
Die Antwortseite wird **vor** der Weitergabe des Codes geschrieben und trägt
`Content-Security-Policy: default-src 'none'; img-src data:; style-src 'unsafe-inline'`,
`Cache-Control: no-store`, `Referrer-Policy: no-referrer`. Sie hat kein Skript und lädt nichts nach
(Logo als `data:`-URI), Texte kommen übersetzt aus dem Dialog und werden escaped. Nach dem Code holt
der Launcher sein Fenster in den Vordergrund.

## Ablauf Gerätecode (Ausweichweg) und Kette
| Schritt | Anfrage | Ergebnis |
|---|---|---|
| 1a | `POST https://login.microsoftonline.com/consumers/oauth2/v2.0/devicecode` (Form: `client_id`, `scope=XboxLive.signin offline_access`) | `device_code`, `user_code`, `verification_uri`, `expires_in`, `interval`, `message` |
| 1b | `POST …/token` (Form: `grant_type=urn:ietf:params:oauth:grant-type:device_code`, `client_id`, `device_code`) alle `interval` Sekunden | `access_token`, `refresh_token`, `expires_in` |
| 1c | Refresh: `POST …/token` (`grant_type=refresh_token`, `client_id`, `refresh_token`, `scope`) | neues Paar; **Refresh-Token rotiert** |
| 2 | `POST https://user.auth.xboxlive.com/user/authenticate` JSON `{Properties:{AuthMethod:"RPS",SiteName:"user.auth.xboxlive.com",RpsTicket:"d=<ms_access>"},RelyingParty:"http://auth.xboxlive.com",TokenType:"JWT"}` | `Token`, `DisplayClaims.xui[0].uhs` |
| 3 | `POST https://xsts.auth.xboxlive.com/xsts/authorize` JSON `{Properties:{SandboxId:"RETAIL",UserTokens:[<xbl>]},RelyingParty:"rp://api.minecraftservices.com/",TokenType:"JWT"}` | XSTS-`Token` + `uhs`; Fehler: 401 mit `XErr` |
| 4 | `POST https://api.minecraftservices.com/authentication/login_with_xbox` JSON `{identityToken:"XBL3.0 x=<uhs>;<xsts>"}` | `access_token`, `expires_in` (86400) |
| 5 | `GET …/entitlements/mcstore` (Bearer) | `items[]` (`product_minecraft`, `game_minecraft`, bei Game Pass `product_game_pass_*`); leer = nicht im Besitz |
| 6 | `GET …/minecraft/profile` (Bearer) | `id`, `name`, `skins[]`, `capes[]`; 404 `NOT_FOUND` = kein Java-Profil |

## Fehler (PROJECT_BRIEF 10.1.4) → Code
| Fall | `AuthError` | `ErrorCode` (UI) |
|---|---|---|
| `authorization_pending` | – (weiter abfragen) | – |
| `slow_down` (RFC 8628, bei Microsoft nicht dokumentiert) | – (Intervall + 5 s) | – |
| `authorization_declined` / `access_denied` (auch als Browser-Umleitung) | `Declined` | `SignInDeclined` |
| `expired_token` / Code-Ablauf | `CodeExpired` | `SignInExpired` |
| Browser: 5 Minuten keine Umleitung | `TimedOut` | `SignInTimedOut` |
| Browser: kein lokaler Port / keine Zufallszahlen | `BrowserFlow(…)` | `BrowserSignInFailed` (+ „Code verwenden“) |
| Browser: andere `error=…` oder `invalid_grant` beim Einlösen | `Microsoft(code)` | `SignInFailed` (Code in `details`) |
| Refresh `invalid_grant` / `interaction_required` / `consent_required` | `ReauthRequired` | `ReauthRequired` |
| XErr 2148916227 / …233 / …235 / …236+237 / …238 | `Xbox(…)` | `XboxBanned` / `XboxNoProfile` / `XboxCountryUnavailable` / `XboxAgeVerification` / `XboxChildAccount` |
| XErr 2148916262 | einmal automatisch neu, dann `Xbox(ExpiredToken)` | `SignInFailed` (wiederholbar) |
| 403 bei `login_with_xbox` | `NotApproved` | `NotApproved` |
| leere Entitlements | `NotOwned` | `NotOwned` (+ Link minecraft.net) |
| Profil 404 | `NoProfile` | `NoMinecraftProfile` (+ Link Profilname) |
| 429 | `RateLimited { retry_after }` (nach Retry mit `Retry-After`) | `RateLimited` (Wartezeit in `details`) |
| Netzwerk | `Core(Http)` | `Network` (wiederholbar) |

Alle Pfade sind mit `wiremock` getestet (`crates/nyron-auth/tests/chain.rs`); der Empfänger zusätzlich
mit echten Sockets (`loopback.rs`), PKCE gegen den Testvektor aus RFC 7636 Anhang B.

## Stolperfallen
- Die Gerätecode-Antwort enthält kein `verification_uri_complete`; Link immer aus der Antwort nehmen.
- Skin-/Cape-URLs kommen als `http://textures.minecraft.net/…`; Nyron schreibt sie auf `https://` um
  (der HTTP-Client ist HTTPS-only) und lädt sie über `account_skin_texture` (Cache `cache/textures/<hash>.png`).
- Die Signaturen der Entitlements werden nicht geprüft: Die Antwort kommt direkt per TLS von Mojang
  und wird nicht gespeichert.
- Konto-Schlüssel ist die Profil-UUID (32 Hex-Zeichen, ohne Bindestriche). Gleiches Konto erneut
  anmelden aktualisiert den Eintrag statt ein Duplikat anzulegen.

## Token-Lebenszyklus
- Minecraft-Token gilt 24 h. Hat er weniger als **2 h** (`MIN_TOKEN_LIFETIME`) übrig, läuft die ganze
  Kette neu (Refresh → Xbox → XSTS → Minecraft); sonst wird nur das Profil neu geladen.
- Beim App-Start werden alle Konten still aktualisiert (`refresh_all`). Abgelehnte Anmeldung → Status
  `reauth_required`, Konto bleibt erhalten.
- Speicherung: siehe ADR 0010.
