---
title: Check the checksum
topic: installation
order: 1
alt: pruefsumme-pruefen
updated: 2026-12-18
status: draft
---
The checksum makes sure that your file is exactly the one we published. If something went wrong during the download or the file was changed, the checksum no longer matches.

## How to check the file

1. Download the installer from the [download page](/en/download).
2. Open the folder that contains the file, for example "Downloads".
3. Hold Shift, right-click inside the folder and choose "Open PowerShell window here" or "Open in Terminal".
4. Run the command shown on the download page under "Checksum". It looks like this:

```powershell
Get-FileHash .\nyron-client-VERSION-setup.exe -Algorithm SHA256
```

5. Compare the value in the "Hash" column with the value on the download page. Upper and lower case do not matter.

## If the values do not match

Do not run the file. Delete it, download it again from the [download page](/en/download) and check again. If the values still do not match, contact us through the [contact form](/en/contact).
