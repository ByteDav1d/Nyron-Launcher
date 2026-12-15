# Microsoft-Anmeldung und Minecraft-Dienste

Code: `crates/nyron-auth` (`oauth.rs`, `services.rs`, `flow.rs`, `store.rs`).
Geprüft am **15.12.2026** gegen
[Microsoft Learn – Device Code Flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code)
und [minecraft.wiki – Microsoft authentication](https://minecraft.wiki/w/Microsoft_authentication).
Live geprüft: Gerätecode-Anfrage mit der echten Client-ID (Antwort 200, `expires_in` 900, `interval` 5).

## Voraussetzung
- Eigene Azure-App, öffentlicher Client, **kein** Geheimnis, „Öffentliche Clientflows zulassen“ = Ja,
  Kontotyp „Nur persönliche Microsoft-Konten“. Client-ID aus `NYRON_MSA_CLIENT_ID` (Build-Zeit, `.env`).
- Ohne Mojang-Freigabe (`https://aka.ms/mce-reviewappid`) antwortet `login_with_xbox` mit **403**
  → `AuthError::NotApproved` → Dialog „noch nicht freigeschaltet“. Alles davor funktioniert schon.
- Für den späteren Browser-Ablauf (Auth-Code + PKCE) muss in Azure zusätzlich die Plattform „Mobile und
  Desktop“ mit `http://localhost` als Umleitungs-URI eingetragen werden. Für den Gerätecode nicht nötig.

## Ablauf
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
| `authorization_declined` / `access_denied` | `Declined` | `SignInDeclined` |
| `expired_token` / Code-Ablauf | `CodeExpired` | `SignInExpired` |
| Refresh `invalid_grant` / `interaction_required` / `consent_required` | `ReauthRequired` | `ReauthRequired` |
| XErr 2148916227 / …233 / …235 / …236+237 / …238 | `Xbox(…)` | `XboxBanned` / `XboxNoProfile` / `XboxCountryUnavailable` / `XboxAgeVerification` / `XboxChildAccount` |
| XErr 2148916262 | einmal automatisch neu, dann `Xbox(ExpiredToken)` | `SignInFailed` (wiederholbar) |
| 403 bei `login_with_xbox` | `NotApproved` | `NotApproved` |
| leere Entitlements | `NotOwned` | `NotOwned` (+ Link minecraft.net) |
| Profil 404 | `NoProfile` | `NoMinecraftProfile` (+ Link Profilname) |
| 429 | `RateLimited { retry_after }` (nach Retry mit `Retry-After`) | `RateLimited` (Wartezeit in `details`) |
| Netzwerk | `Core(Http)` | `Network` (wiederholbar) |

Alle Pfade sind mit `wiremock` getestet (`crates/nyron-auth/tests/chain.rs`).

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
