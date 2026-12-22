# OSRS PvM Hub

An offline Windows app for Old School RuneScape: a DPS calculator, combat achievements tracker, boss loot viewer with kill simulator, and an upgrade path planner.

## Download

Get the zip from the repository's **Releases** page, extract it, and run `OSRS PvM Hub.exe`. `README.txt` inside has the details. The app is not code-signed, so Windows may show a warning the first time.

Banks, loadouts and progress are saved on each player's own PC. Nothing personal is in this repository.

## Run from source

Needs [Node.js](https://nodejs.org).

```
npm install
npm start
```

## What is where

| Path | What it is |
| --- | --- |
| `main.js`, `preload.js` | Desktop shell (Electron), WikiSync and Character Exporter reading |
| `updater.js`, `apply-update.js` | Checks Releases for a newer version and installs it |
| `app/index.html` | The hub and combat achievements tab |
| `app/calc/` | DPS calculator, with item and monster data |
| `app/loot/` | Loot tab and its drop data |
| `app/upgrades/` | Upgrade path tab |
| `tests/` | Regression tests. `tests/profiles/` covers character profiles, `tests/update/` the self-update |
| `tools/` | Scripts that built the data files from the OSRS Wiki |

The scripts in `tools/`, and some of the tests, still contain the folder paths of the machine they were written on (`/mnt/project-files`, `/tmp/...`). Change those before running them. The app itself doesn't need them.

## Releasing an update

When the app starts it looks at the newest release here. If its tag is higher than the app's own version, the app offers to download it and swaps itself over. So for each update:

1. Edit the files and raise `version` in `package.json` to the date, such as `2026.12.23`. For a second release on one day use `2026.12.23-1`.
2. Run `npm run pack`, put `dist/app.asar` in the app folder's `resources` folder, and zip the app folder as `OSRS-PvM-Hub-Windows.zip`. The app looks for exactly that name.
3. Publish a release tagged with the same version and a `v` in front (`v2026.12.23`), with the zip attached. Don't mark it as a pre-release, because the app ignores those.

If the tag is higher than the `version` inside the zip, players are offered the same update every time they start the app.

A build without the `updates` block in `package.json` never checks for updates. `node tests/update/run.js <Electron app folder>` tests the whole update against a local stand-in for GitHub.

## Credits

Game data and images come from the [Old School RuneScape Wiki](https://oldschool.runescape.wiki). Old School RuneScape belongs to Jagex; this is an unofficial fan project.
