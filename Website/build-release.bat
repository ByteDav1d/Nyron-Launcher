@echo off
rem Builds the upload package of the website (ZIP in the release folder).
rem   build-release.bat          menu: [1] first installation, [2] update
rem   build-release.bat 1        first installation without the menu (also: first)
rem   build-release.bat 2        update without the menu (also: update)
rem Optional second argument: the website address, default is app.url of config\config.php.
rem The work is done by tools\package.ps1; this file only asks and starts it.
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
title Nyron website - release package

set "PACK_EXIT=0"
set "PACK_MENU=0"
set "PACK_MODE="
set "PACK_URL=%~2"
if /i "%~1"=="1" set "PACK_MODE=First"
if /i "%~1"=="first" set "PACK_MODE=First"
if /i "%~1"=="2" set "PACK_MODE=Update"
if /i "%~1"=="update" set "PACK_MODE=Update"
if defined PACK_MODE goto run

set "PACK_MENU=1"
echo.
echo   Nyron website - release package
echo   ===============================
echo.
echo   [1] First installation - everything the server needs plus a ready
echo                            config\config.local.php for the right address
echo   [2] Update             - the same files without config.local.php and
echo                            storage (safe to upload over a running site)
echo   [Q] Quit
echo.
choice /c 12Q /n /m "Your choice: "
if errorlevel 3 goto end
if errorlevel 2 set "PACK_MODE=Update"
if errorlevel 1 if not defined PACK_MODE set "PACK_MODE=First"

:run
echo.
if defined PACK_URL (
    powershell -NoProfile -ExecutionPolicy Bypass -File "tools\package.ps1" -Mode %PACK_MODE% -Url "%PACK_URL%"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -File "tools\package.ps1" -Mode %PACK_MODE%
)
if errorlevel 1 goto fail
if "%PACK_MENU%"=="0" goto end
echo.
choice /c YN /m "Open the release folder"
if errorlevel 2 goto end
start "" explorer "release"
goto end

:fail
echo.
echo   The package was not created. See the messages above.
set "PACK_EXIT=1"

:end
if "%PACK_MENU%"=="1" pause
exit /b %PACK_EXIT%
