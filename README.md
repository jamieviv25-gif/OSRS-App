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
| `app/index.html` | The hub and combat achievements tab |
| `app/calc/` | DPS calculator, with item and monster data |
| `app/loot/` | Loot tab and its drop data |
| `app/upgrades/` | Upgrade path tab |
| `tests/` | Regression tests. `tests/profiles/` covers character profiles |
| `tools/` | Scripts that built the data files from the OSRS Wiki |

The scripts in `tools/`, and some of the tests, still contain the folder paths of the machine they were written on (`/mnt/project-files`, `/tmp/...`). Change those before running them. The app itself doesn't need them.

## Updating the app

Edit the files in `app/`, check with `npm start`, then `npm run pack`. That writes `dist/app.asar`; close the app and put the file in its `resources` folder in place of the old one.

## Credits

Game data and images come from the [Old School RuneScape Wiki](https://oldschool.runescape.wiki). Old School RuneScape belongs to Jagex; this is an unofficial fan project.
