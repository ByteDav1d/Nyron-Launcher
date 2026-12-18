@echo off
rem Rebuilds Nyron Client (release build + NSIS installer).
rem   rebuild.bat        menu: [1] quick build, [2] full rebuild
rem   rebuild.bat 1      quick build without the menu (also: quick)
rem   rebuild.bat 2      full rebuild without the menu (also: full)
rem
rem Every variable of this script starts with REBUILD_: the build inherits them, and
rem build tools read short names (embed-resource takes RC as the resource compiler).
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
title Nyron Client - rebuild

set "REBUILD_EXIT=0"
set "REBUILD_MENU=0"
set "REBUILD_MODE=%~1"
if /i "%REBUILD_MODE%"=="1" goto check_tools
if /i "%REBUILD_MODE%"=="quick" goto check_tools
if /i "%REBUILD_MODE%"=="2" goto check_tools
if /i "%REBUILD_MODE%"=="full" goto check_tools
set "REBUILD_MENU=1"
set "REBUILD_MODE="

:check_tools
where pnpm >nul 2>&1
if errorlevel 1 goto no_pnpm
where cargo >nul 2>&1
if errorlevel 1 goto no_cargo
if defined REBUILD_MODE goto run_mode

:menu
echo.
echo   Nyron Client - rebuild
echo   ======================
echo.
echo   [1] Quick build   - rebuilds only what changed (a few minutes)
echo   [2] Full rebuild  - deletes all build output first (10 minutes or more)
echo   [Q] Quit
echo.
choice /c 12Q /n /m "Your choice: "
if errorlevel 3 goto end
if errorlevel 2 goto full_confirm
if errorlevel 1 goto quick
goto end

:run_mode
if /i "%REBUILD_MODE%"=="1" goto quick
if /i "%REBUILD_MODE%"=="quick" goto quick
goto full

rem ---------------------------------------------------------------- quick build
:quick
call :prepare
if errorlevel 1 goto fail
set "REBUILD_START=%time%"
echo.
echo   [1/2] Installing dependencies ...
call pnpm install
if errorlevel 1 goto fail
echo.
echo   [2/2] Building the launcher ...
call pnpm tauri build
if errorlevel 1 goto fail
goto done

rem ---------------------------------------------------------------- full rebuild
:full_confirm
echo.
echo   This deletes the whole target folder: all Rust build output, the last
echo   installer and NyronClient.exe. The next build starts from scratch.
choice /c YN /m "Continue"
if errorlevel 2 goto menu

:full
call :prepare
if errorlevel 1 goto fail
set "REBUILD_START=%time%"
echo.
echo   [1/3] Deleting the build output ...

:clean
cargo clean
if errorlevel 1 goto clean_failed
if exist "apps\launcher\dist" rmdir /s /q "apps\launcher\dist"
echo.
echo   [2/3] Installing dependencies ...
call pnpm install
if errorlevel 1 goto fail
echo.
echo   [3/3] Building the launcher ...
call pnpm tauri build
if errorlevel 1 goto fail
goto done

:clean_failed
echo.
echo   Some build files are still in use, so they could not be deleted.
echo   Looking for programs that use the target folder ...
call :lockers list
if errorlevel 10 goto clean_failed_found
echo   No program has them open any more. Often a virus scanner holds new files
echo   for a moment; also close other terminals or editors that run a build.
choice /c RQ /n /m "[R] try again   [Q] quit: "
if errorlevel 2 goto fail
goto clean

:clean_failed_found
echo.
choice /c RSQ /n /m "[R] try again   [S] stop the programs above and try again   [Q] quit: "
if errorlevel 3 goto fail
if errorlevel 2 call :lockers stop
goto clean

rem ---------------------------------------------------------------- results
:done
echo.
echo   ============================================================
echo   Build finished. Started %REBUILD_START%, finished %time%.
for %%F in ("target\release\bundle\nsis\*.exe") do echo   Installer: %%~fF
echo   Program:   %CD%\target\release\NyronClient.exe
echo   ============================================================
if "%REBUILD_MENU%"=="0" goto end
echo.
choice /c YN /m "Open the installer folder"
if errorlevel 2 goto end
start "" explorer "target\release\bundle\nsis"
goto end

:no_pnpm
echo.
echo   pnpm was not found. Install Node.js and pnpm first (see docs\SETUP.md).
goto fail

:no_cargo
echo.
echo   cargo was not found. Install Rust via rustup first (see docs\SETUP.md).
goto fail

:fail
echo.
echo   The build did not finish. See the messages above.
set "REBUILD_EXIT=1"

:end
if "%REBUILD_MENU%"=="1" pause
exit /b %REBUILD_EXIT%

rem ---------------------------------------------------------------- subroutines
rem Closes a running Nyron Client (it locks NyronClient.exe) and checks the
rem Microsoft client ID. Exit code 1 when the user keeps the launcher open.
:prepare
rem Only a launcher that runs from this folder's target\ blocks the build. An installed copy
rem (e.g. in %LOCALAPPDATA%) is a different file and stays untouched.
powershell -NoProfile -Command "$t = (Join-Path (Get-Location) 'target') + '\'; if (@(Get-Process NyronClient -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($t, 'OrdinalIgnoreCase') }).Count -gt 0) { exit 10 }"
if not errorlevel 10 goto prepare_env
echo.
echo   Nyron Client is still running from the target folder. It has to be closed,
echo   otherwise the build cannot replace NyronClient.exe.
choice /c YN /m "Close Nyron Client now"
if errorlevel 2 exit /b 1
powershell -NoProfile -Command "$t = (Join-Path (Get-Location) 'target') + '\'; Get-Process NyronClient -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($t, 'OrdinalIgnoreCase') } | Stop-Process -Force"
ping -n 3 127.0.0.1 >nul
:prepare_env
if defined NYRON_MSA_CLIENT_ID exit /b 0
if exist ".env" findstr /r /b /c:"NYRON_MSA_CLIENT_ID=." ".env" >nul 2>&1
if exist ".env" if not errorlevel 1 exit /b 0
echo.
echo   Note: NYRON_MSA_CLIENT_ID is missing in .env, so Microsoft sign-in will be
echo   switched off in this build (see docs\SETUP.md).
exit /b 0

rem Lists (%1 = list) or stops (%1 = stop) the programs that run from the target
rem folder or have a file from it loaded. Exit code 10 when there are any.
:lockers
powershell -NoProfile -Command "$stop = '%~1' -eq 'stop'; $t = (Join-Path (Get-Location) 'target') + '\'; $found = @(Get-Process | Where-Object { $proc = $_; try { ($proc.Path -and $proc.Path.StartsWith($t, 'OrdinalIgnoreCase')) -or @($proc.Modules | Where-Object { $_.FileName.StartsWith($t, 'OrdinalIgnoreCase') }).Count -gt 0 } catch { $false } }); foreach ($p in $found) { if ($stop) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; '    stopped ' + $p.ProcessName + ' (PID ' + $p.Id + ')' } else { '    ' + $p.ProcessName + ' (PID ' + $p.Id + ')' } }; if (-not $stop -and @($found | Where-Object { $_.ProcessName -match '^(rustc|cargo|build_script)' }).Count -gt 0) { ''; '  rustc or build_script means another build is still running in this folder:'; '  wait until it has finished and press R, or press S to stop it.' }; if ($stop) { Start-Sleep -Seconds 2 }; if ($found.Count -gt 0) { exit 10 }"
exit /b %errorlevel%
