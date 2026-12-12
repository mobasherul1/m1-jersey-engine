![M1 Jersey Engine — Under Development](assets/m1-jersey-engine-banner.png)

# M1 Jersey Engine

> **🚧 Under development**  
> The latest published build is **v3.10.147**. Features, layouts and file output may change while development continues. Please test with copies of your production files and keep backups.

**M1 Jersey Engine** is a free, offline Adobe Illustrator CEP extension for sublimation jersey production. It reads player lists and jersey designs, prepares fronts, backs and sleeves, arranges pieces for fabric printing, and exports production-ready sheets.

Created and copyrighted by **Md Mobasherul Hasan**.

## Free to use — credit required

M1 Jersey Engine is **free to use**. Whoever uses, shares, modifies or builds upon it must give clear credit to the original creator:

> **M1 Jersey Engine created by Md Mobasherul Hasan**

Please keep this credit visible in the product, documentation, repository, credits/about section, or another reasonable public place. The main copyright and original creator credit remain with **Md Mobasherul Hasan**. See [LICENSE](LICENSE) for the full terms.

## What it does

- Classic, Kids Nesting, Nesting, Canvas, Max Fill and Lite E. workflows
- Player roster intake from CSV and pasted lists
- Name, number, size, sleeve and blood-group handling
- Half- and full-sleeve jersey design workflows
- Size and AO ratio charts with saved custom options
- Layout preview and manual arrangement tools
- Multi-sheet fabric nesting
- EPS, PDF and image export options
- Offline use — no account, licence server, print counter or API key

## Download

Download the latest ZIP from the **Releases** section of this repository:

**M1-Jersey-Engine-v3.10.147-Free.zip**

## Install on Windows

1. Download and unzip the release.
2. Double-click **Install.bat**.
3. Restart Adobe Illustrator.
4. Open the panel from **Window → Extensions → M1 Jersey Engine**.

The installer copies the extension to:

```text
%APPDATA%\Adobe\CEP\extensions\M1JerseyEngine
```

It also enables unsigned CEP panels for the supported CSXS versions.

## Manual installation

Copy the extension folder to one of these locations:

- **Windows:** `%APPDATA%\Adobe\CEP\extensions\M1JerseyEngine`
- **macOS:** `~/Library/Application Support/Adobe/CEP/extensions/M1JerseyEngine`

Because this is an unsigned development build, Illustrator must allow unsigned CEP panels (`PlayerDebugMode = 1`) for the relevant CSXS version. Restart Illustrator after installation.

## Development status

This project is actively **under development**. It is shared early so users can test it, report problems and suggest improvements. Do not rely on it as your only production copy until you have verified the output for your own workflow.

## Creator and copyright

**Original creator:** Md Mobasherul Hasan  
**Copyright:** © 2026 Md Mobasherul Hasan

Free use is permitted under the attribution terms in [LICENSE](LICENSE). Third-party components remain under their own licences; see [NOTICE.md](NOTICE.md).
