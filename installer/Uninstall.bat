REM ===== SECTION MAP (v3.9.1) =====
REM Every logical section in this file is marked with a
REM "REM ===== SECTION: <name> =====" line at its start and a
REM "REM ===== END SECTION: <name> =====" line at its end, so a
REM fix can stay inside its own section. Sections:
REM 1. Header + destination
REM 2. Remove extension folder
REM 3. PlayerDebugMode note + done
REM ===== END SECTION MAP =====

REM ===== SECTION: Header + destination =====
@echo off
REM ============================================================
REM  M1 Jersey Engine - One-Click Uninstall (Windows)
REM  Double-click this file. Removes the extension folder only;
REM  the PlayerDebugMode setting is left in place. No admin needed.
REM ============================================================
setlocal
title M1 Jersey Engine - Uninstall
echo.
echo  M1 Jersey Engine - Uninstall
echo  ============================
echo.

set "DEST=%APPDATA%\Adobe\CEP\extensions\M1JerseyEngine"
REM v3.9.78 (E-P1b): LEGACY is the folder name the old Help/README step 1
REM told users to install into (m1-jersey-engine); uninstall removes it
REM too, so no stale copy of the extension is left behind.
set "LEGACY=%APPDATA%\Adobe\CEP\extensions\m1-jersey-engine"

REM ===== END SECTION: Header + destination =====
REM ===== SECTION: Remove extension folder =====
REM v3.9.78 (E-P1d): "Removed." is printed only after the folder is
REM verified gone. A locked folder (Illustrator open) used to report
REM success; now it says so plainly and exits non-zero.
if exist "%DEST%" (
  echo  Removing %DEST%
  rmdir /S /Q "%DEST%"
  if exist "%DEST%" (
    echo  ERROR: Could not remove %DEST% - it may be locked because Illustrator is open.
    echo  Close Illustrator and run Uninstall.bat again.
    pause
    exit /b 1
  )
  echo  Removed.
) else (
  echo  Extension folder not found - nothing to remove.
)
REM v3.9.78 (E-P1b): remove the legacy folder the same verified way.
if exist "%LEGACY%" (
  echo  Removing the old m1-jersey-engine folder...
  rmdir /S /Q "%LEGACY%"
  if exist "%LEGACY%" (
    echo  ERROR: Could not remove %LEGACY% - it may be locked because Illustrator is open.
    echo  Close Illustrator and run Uninstall.bat again.
    pause
    exit /b 1
  )
  echo  Removed the old m1-jersey-engine folder.
)
echo.

REM ===== END SECTION: Remove extension folder =====
REM ===== SECTION: PlayerDebugMode note + done =====
REM v3.8: the PlayerDebugMode setting is deliberately LEFT in place.
REM It is shared with every other unsigned CEP extension — deleting it
REM here could break them. If you really want it gone, delete the
REM PlayerDebugMode value under HKCU\SOFTWARE\Adobe\CSXS.* yourself
REM in Registry Editor (see README-INSTALL.txt).
echo  The PlayerDebugMode setting was left in place on purpose.
echo  Done. Restart Illustrator.
echo.
pause
exit /b 0
REM ===== END SECTION: PlayerDebugMode note + done =====
