REM ===== SECTION MAP (v3.9.1) =====
REM Every logical section in this file is marked with a
REM "REM ===== SECTION: <name> =====" line at its start and a
REM "REM ===== END SECTION: <name> =====" line at its end, so a
REM fix can stay inside its own section. Sections:
REM 1. Header + source / destination checks
REM 2. Copy files [1/2]
REM 3. Enable unsigned extensions [2/2]
REM 4. Installed message
REM ===== END SECTION MAP =====

REM ===== SECTION: Header + source / destination checks =====
@echo off
REM ============================================================
REM  M1 Jersey Engine v3.10.147 - One-Click Install (Windows)
REM  Double-click this file. No admin needed. No typing needed.
REM  It copies the extension into Adobe's CEP extensions folder
REM  and turns on the unsigned-extension setting Illustrator needs.
REM  Close Illustrator first, then run this, then open Illustrator.
REM ============================================================
setlocal
title M1 Jersey Engine - One-Click Install
echo.
echo  M1 Jersey Engine v3.10.147 - One-Click Install
echo  ==========================================
echo.

set "SRC=%~dp0M1JerseyEngine"
set "DEST=%APPDATA%\Adobe\CEP\extensions\M1JerseyEngine"
REM v3.9.78 (E-P1b): LEGACY is the folder name the old Help/README step 1
REM told users to install into (m1-jersey-engine). A user who followed
REM those steps has that folder next to this one; the copy step below
REM removes it (verified) so an upgrade never leaves two folders
REM sharing one BundleId. M1JerseyEngine stays the one folder name.
set "LEGACY=%APPDATA%\Adobe\CEP\extensions\m1-jersey-engine"

if "%APPDATA%"=="" (
  echo  ERROR: Could not find your AppData folder.
  echo  Please install manually - see README-INSTALL.txt
  pause
  exit /b 1
)

if not exist "%SRC%\CSXS\manifest.xml" (
  echo  ERROR: M1JerseyEngine folder not found next to this file.
  echo  Keep Install.bat and the M1JerseyEngine folder together,
  echo  in the same folder you extracted the zip into.
  pause
  exit /b 1
)

REM ===== END SECTION: Header + source / destination checks =====
REM ===== SECTION: Copy files [1/2] =====
echo  [1/2] Copying files to:
echo        %DEST%
if not exist "%APPDATA%\Adobe\CEP\extensions" mkdir "%APPDATA%\Adobe\CEP\extensions" >nul 2>&1
REM v3.9.78 (E-P1b): remove the legacy folder first, verified —
REM if it cannot be removed the install stops here, before the
REM new copy, so two folders are never left behind.
if exist "%LEGACY%" (
  echo  Removing the old m1-jersey-engine folder...
  rmdir /S /Q "%LEGACY%" >nul 2>&1
  if exist "%LEGACY%" (
    echo  ERROR: Could not remove the old install at %LEGACY% - it may be locked because Illustrator is open.
    echo  Close Illustrator and run Install.bat again.
    pause
    exit /b 1
  )
)
REM v3.9.78 (E-P1e): the clean-out is now verified — if rmdir fails
REM (Illustrator holding the folder open) the install stops here
REM with a plain message instead of overlaying xcopy onto a stale
REM tree, where files deleted in the new version would survive.
if exist "%DEST%" (
  rmdir /S /Q "%DEST%" >nul 2>&1
  if exist "%DEST%" (
    echo  ERROR: Could not clear the old install at %DEST% - it may be locked because Illustrator is open.
    echo  Close Illustrator and run Install.bat again.
    pause
    exit /b 1
  )
)
REM v3.9.94 (E-P3e): no >nul here — xcopy prints every file it copies
REM and names the ones it cannot, so a failed file is visible instead of
REM hidden behind the errorlevel check below.
xcopy /E /I /Y "%SRC%" "%DEST%"
if errorlevel 1 (
  echo  ERROR: Copy failed. Close Illustrator and try again.
  pause
  exit /b 1
)
echo        Done.
echo.

REM ===== END SECTION: Copy files [1/2] =====
REM ===== SECTION: Enable unsigned extensions [2/2] =====
echo  [2/2] Enabling unsigned extensions for Illustrator...
for %%v in (9 10 11 12 13 14 15 16 17 18 19 20) do (
  reg add "HKCU\SOFTWARE\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)
echo        Done.
echo.
REM ===== END SECTION: Enable unsigned extensions [2/2] =====
REM ===== SECTION: Installed message =====
echo  Installed! Now:
echo    1. Open Illustrator.
echo    2. Window ^> Extensions ^> M1 Jersey Engine
echo.
echo  To remove it later, double-click Uninstall.bat
echo.
pause
exit /b 0
REM ===== END SECTION: Installed message =====
