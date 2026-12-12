# ===== SECTION MAP (v3.9.1) =====
# Every logical section in this file is marked with a
# "# ===== SECTION: <name> =====" line at its start and a
# "# ===== END SECTION: <name> =====" line at its end, so a
# fix can stay inside its own section. Sections:
# 1. Header + source / destination checks
# 2. Copy files [1/2]
# 3. Enable unsigned extensions [2/2]
# 4. Installed message
# ===== END SECTION MAP =====

# ===== SECTION: Header + source / destination checks =====
# M1 Jersey Engine v3.10.147 - One-Click Install (PowerShell)
# Right-click > Run with PowerShell, or double-click Install.bat instead.
# No admin needed. Close Illustrator first, then run this.
$ErrorActionPreference = "Stop"
Write-Host ""
Write-Host " M1 Jersey Engine v3.10.147 - One-Click Install"
Write-Host " =========================================="
$src = Join-Path $PSScriptRoot "M1JerseyEngine"
# v3.9.94 (E-P3e): Install.bat already refused an empty %APPDATA%;
# this file did not — an empty $env:APPDATA made Join-Path build a
# broken destination and the copy land somewhere unintended. Refuse
# first, like the .bat does, before any path is built from it.
if ([string]::IsNullOrWhiteSpace($env:APPDATA)) {
    Write-Host " ERROR: Could not find your AppData folder."
    Write-Host " Please install manually - see README-INSTALL.txt"
    Read-Host "Press Enter to close"
    exit 1
}
$dest = Join-Path $env:APPDATA "Adobe\CEP\extensions\M1JerseyEngine"
# v3.9.78 (E-P1b): LEGACY is the folder name the old Help/README step 1
# told users to install into (m1-jersey-engine); the copy step below
# removes it (verified) so an upgrade never leaves two folders sharing
# one BundleId. M1JerseyEngine stays the one folder name.
$legacy = Join-Path $env:APPDATA "Adobe\CEP\extensions\m1-jersey-engine"
if (-not (Test-Path (Join-Path $src "CSXS\manifest.xml"))) {
    Write-Host " ERROR: M1JerseyEngine folder not found next to this file."
    Write-Host " Keep Install.ps1 and the M1JerseyEngine folder together."
    Read-Host "Press Enter to close"
    exit 1
}
# ===== END SECTION: Header + source / destination checks =====
# ===== SECTION: Copy files [1/2] =====
Write-Host "[1/2] Copying files to $dest"
# v3.8.6 (T-L08): clean the destination first, like Install.bat does —
# files removed in a new version must not survive an upgrade.
# v3.9.78 (E-P1b): remove the legacy folder first, verified — if it
# cannot be removed the install stops here, before the new copy,
# so two folders are never left behind.
if (Test-Path $legacy) {
    Write-Host "Removing the old m1-jersey-engine folder..."
    Remove-Item $legacy -Recurse -Force
    if (Test-Path $legacy) {
        Write-Host " ERROR: Could not remove the old install at $legacy - it may be locked because Illustrator is open."
        Write-Host " Close Illustrator and run Install.ps1 again."
        Read-Host "Press Enter to close"
        exit 1
    }
}
# v3.9.78 (E-P1e): the clean-out is now verified — if Remove-Item
# fails (Illustrator holding the folder open) the install stops
# here with a plain message instead of overlaying Copy-Item onto
# a stale tree, where files deleted in the new version survive.
if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
    if (Test-Path $dest) {
        Write-Host " ERROR: Could not clear the old install at $dest - it may be locked because Illustrator is open."
        Write-Host " Close Illustrator and run Install.ps1 again."
        Read-Host "Press Enter to close"
        exit 1
    }
}
New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
Copy-Item -Path (Join-Path $src "*") -Destination $dest -Recurse -Force
Write-Host "      Done."
# ===== END SECTION: Copy files [1/2] =====
# ===== SECTION: Enable unsigned extensions [2/2] =====
Write-Host "[2/2] Enabling unsigned extensions for Illustrator..."
foreach ($v in 9..20) {
    $key = "HKCU:\SOFTWARE\Adobe\CSXS.$v"
    New-Item -Path $key -Force | Out-Null
    Set-ItemProperty -Path $key -Name "PlayerDebugMode" -Value "1" -Type String
}
Write-Host "      Done."
Write-Host ""
# ===== END SECTION: Enable unsigned extensions [2/2] =====
# ===== SECTION: Installed message =====
Write-Host " Installed! Open Illustrator again."
Write-Host " Window > Extensions > M1 Jersey Engine"
Write-Host ""
Read-Host "Press Enter to close"
# ===== END SECTION: Installed message =====
