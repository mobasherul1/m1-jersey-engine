===== SECTION MAP (v3.9.1) =====
Every logical section in this file is marked with a
"===== SECTION: <name> =====" line at its start and a
"===== END SECTION: <name> =====" line at its end, so a
fix can stay inside its own section. Sections:
1. Header
2. Windows — the easy way
3. Mac
4. Uninstall (Windows)
5. Manual install
6. Troubleshooting
===== END SECTION MAP =====

===== SECTION: Header =====
M1 Jersey Engine v3.10.147 — One-Click Install
=============================================

===== END SECTION: Header =====
===== SECTION: Windows — the easy way =====
WINDOWS — the easy way (recommended)
1. Extract this zip anywhere (for example, your Desktop).
2. Close Adobe Illustrator if it is open.
3. Double-click Install.bat
4. Wait for "Installed!" then press any key.
5. Open Illustrator.
6. Window > Extensions > M1 Jersey Engine

That is all. Install.bat does two things and nothing else:
  - Copies the M1JerseyEngine folder to
    %APPDATA%\Adobe\CEP\extensions\M1JerseyEngine
  - Sets PlayerDebugMode = 1 for CSXS 9 to 20 under
    HKEY_CURRENT_USER\SOFTWARE\Adobe\CSXS.*
    (Illustrator needs this once because the extension is unsigned.
     A signed .zxp would remove this step in a future release.)

No admin rights are needed. No files are sent anywhere.
If Install.bat is blocked by Windows SmartScreen, right-click it >
Properties > Unblock, or use Install.ps1 instead
(right-click > Run with PowerShell).

===== END SECTION: Windows — the easy way =====
===== SECTION: Mac =====
MAC
1. Copy the M1JerseyEngine folder to:
   ~/Library/Application Support/Adobe/CEP/extensions/M1JerseyEngine
2. In Terminal, run (use the CSXS number for your Illustrator version — 9 is the oldest the extension supports):
   defaults write com.adobe.CSXS.9 PlayerDebugMode 1
3. Restart Illustrator, then Window > Extensions > M1 Jersey Engine

===== END SECTION: Mac =====
===== SECTION: Uninstall (Windows) =====
UNINSTALL (Windows)
Double-click Uninstall.bat — it removes the extension folder only.
It deliberately leaves the PlayerDebugMode setting in place: that
setting is shared with every other unsigned CEP extension, so deleting
it could break them. If you really want it gone, delete the
PlayerDebugMode value under HKEY_CURRENT_USER\SOFTWARE\Adobe\CSXS.*
yourself in Registry Editor. Restart Illustrator afterwards.

===== END SECTION: Uninstall (Windows) =====
===== SECTION: Manual install =====
MANUAL INSTALL (if the one-click install fails)
See the Install section in M1JerseyEngine/README.md

===== END SECTION: Manual install =====
===== SECTION: Troubleshooting =====
TROUBLESHOOTING
- "M1JerseyEngine folder not found": keep Install.bat and the
  M1JerseyEngine folder together, in the same extracted folder.
- Panel does not appear in Window > Extensions: restart Illustrator,
  and check the extension is in %APPDATA%\Adobe\CEP\extensions\
- Panel opens but every button reports "bridge unavailable": you opened the
  HTML file in a browser by mistake — open it from inside Illustrator.
===== END SECTION: Troubleshooting =====
