---
title: Where Nyron stores data
topic: privacy
order: 2
alt: datenordner
updated: 2026-12-18
status: draft
---
Nyron Client keeps everything it needs in one folder in your Windows user profile:

```text
%APPDATA%\NyronClient
```

To open it, press the Windows key and R, type the following command and press Enter.

```text
explorer %APPDATA%\NyronClient
```

## What is in it

- `profiles`: your profiles, each with its own folder for mods, settings and worlds
- `settings.json`: the launcher settings
- `accounts.json`: the list of your accounts (name and profile, no sign-in data)
- `secrets`: your sign-in data, encrypted by Windows and readable only by your Windows user
- `skins`, `cache`, `meta`: cached data such as skins and version lists
- `logs`: logs that help with troubleshooting

## Sign-in data

Sign-in data is stored only in encrypted form in the `secrets` folder. It does not leave your PC towards Nyron: for signing in, the launcher only talks to Microsoft, Xbox and Mojang.
