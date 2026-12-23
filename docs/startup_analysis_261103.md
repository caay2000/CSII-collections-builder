# Analysis of the slow startup of Cities: Skylines II

**Date:** 2026-11-03
**Status:** Initial diagnosis, to be resumed. Nothing has been changed in the game or in the mods.
**Sample:** a single session (startup at 08:23, save loaded at 09:10). A single startup does not
allow generalizing: the measurement must be repeated before making drastic decisions.

## How it was measured
The game already writes timestamps in `Logs/` (the game's user data folder, in WSL
`/mnt/c/Users/caay2/AppData/LocalLow/Colossal Order/Cities Skylines II/Logs`). The script
`tools/startup_report.py` generates this timeline from those logs, without touching anything:

    python3 tools/startup_report.py            # uses the default logs folder
    python3 tools/startup_report.py <folder> --gap 30 --top 10

The logs are overwritten on every startup, so **keep a copy** of `Logs/` (or of the script output)
before each measurement if you want to compare. `Player-prev.log` (previous session) also works as a second sample.

## Timeline of the analyzed session

| Time | Since start | Milestone |
|---|---|---|
| 08:23:08 | 0 | First game timestamp |
| 08:24:13 | 1.1 min | Asset library loaded |
| 08:28:30 | 5.4 min | Paradox Mods database registered; mod preloading starts |
| 08:31:24 | 8.3 min | Playset activated (`OnActivePlaysetChanged` took 173.6 s); ECS systems are created |
| 08:35:16 | 12.1 min | `ExtraAssetsImporter` (EAI) starts |
| 08:49:50 | 26.7 min | Startup completed, **main menu available** |
| 08:56:09 | 33.0 min | EAI finishes loading its assets |
| 09:09:55 | 46.8 min | Two mods are disabled (Map Texture Replacer, Tampa Bay 57 KM) |
| 09:10:17 | 47.1 min | Save starts loading |
| 09:10:52 | 47.7 min | **Save loaded** (35 s) |

The log goes silent between 08:56 and 09:09, about 13 minutes. It is not possible to tell "waiting
in the menu" from "game frozen". If it happens again, note the time of what you see on screen.

## Data pointing to the culprits
- **`ExtraAssetsImporter`**: its data folder (`ModsData/ExtraAssetsImporter`) takes up **8.4 GB in 20,905
  files**. **Correction:** its own load is short. Its `OnLoad` lasts less than 1 s (08:35:16). After that its log
  goes quiet for 14 minutes (08:35 to 08:50), until "Failed to relocate database" and "Registered 'EAI' database"
  (08:50:06, in `FileSystem.log`). Its visible work ("Start loading custom stuff") runs from 08:51:06 to 08:56:09,
  that is **5 minutes**. The 14 minutes of silence coincide with the game's general prefab loading: it is not
  proven how much of that time is due to EAI (it could be the game indexing its 20,905 files).
  Its log has 2,225 info lines and 39 warnings.
- **Where EAI's visible time goes** (estimated by splitting the time between `RenderPrefab` lines, only
  those 5 minutes): Wall Decor Comics-Movie-Saga 9.3%, Grates and Covers 8.2%, Farming Surfaces & Decals
  7.6%, Edges and Borders 7.4%, RealVision Decals 7.2%, Doors and Windows 6.0%, Creator Graffiti 5.0%.
- **Mod prefab loading**: between 08:31 and 08:49 (18 minutes) the game creates systems and loads prefabs.
  In that phase there are **3,354 "missing reference" warnings** (`FileSystem.log`) and **306 "Duplicate prefab ID"**
  (`SceneFlow.log`), which points to asset packs that are broken, duplicated or overriding each other.
- **Before the mods (5.4 min) and playset activation (173 s)**: consistent with a large mod cache.
  The `.cache` folder takes up **80 GB**.
- Other large folders: `AssetIconLibrary` 690 MB, `Skyve` 386 MB, `CustomZones` 97 MB, `PO2` 71 MB.
- Mods with the most log activity in the first hour: `I18NEverywhere` (1,204 lines, 35 min active),
  `Better Transit Selector` (976 lines, 36 min), `UI.log` (416 lines, 47 min).
- **The save is not the bottleneck**: 35 s.
- **`BuildingCollections` has no influence**: its `OnLoad` and the collections loading take less than 0.2 s.

## Verdict
Startup is dominated by the **loading of asset mods**, not by the save or by small mods. Of the
33 minutes until everything is loaded, `ExtraAssetsImporter` has **5 minutes of proven work** and
there are 18 of prefab loading for all the mods, of which its share cannot be isolated. The
cost of the playset and of the packs with broken references cannot be ruled out either. This is a **provisional** conclusion: it comes from a single startup and from correlations in the logs, not from a controlled
test. The way to confirm it is to measure while disabling things, one at a time.

## Proposed next steps (nothing done yet)
1. **Second sample**: run the script on `Player-prev.log` and on the logs of the next startup, to see
   whether the timeline repeats (and whether the ">20 min" you mention match).
2. **EAI test**: start with `ExtraAssetsImporter` disabled (or with fewer packs) and compare the time
   to the menu. It is the main suspect, but only this test will say how much it really weighs.
3. **Clean up warnings**: list which packs generate the "missing reference" and the "Duplicate prefab ID"
   (they appear with the pack name in the logs) and remove the duplicated or broken ones.
4. **Cache**: list what takes up the 80 GB of `.cache` and which mods are no longer in the playset, to decide what to
   clean up. Do not delete anything without checking.
5. **Second script, optional**: a per-mod summary with its load time and warnings, if more detail is needed.
6. Compare before and after with `tools/startup_report.py` and save the reports with a date.

## What is NOT known
- What the game did between 08:56 and 09:09.
- Whether EAI's time is proportional to the 8.4 GB or to the number of files (20,905).
- Whether the slowness is always the same or varies with the content of the playset (you mention it sometimes goes over 20 min).
- Whether the disk is SSD or HDD (the partition is 0.9 TB; I have not checked the type).

## Capture with Process Monitor (2026-11-08)
Goal: see what the game reads from second 0, including what happens before the mods load (asset library,
Paradox Mods, playset), and tell whether the minutes of silence are disk or CPU. The analysis is done by
`tools/procmon_report.py`.

1. **Setup (once):** download Process Monitor (https://learn.microsoft.com/sysinternals/downloads/procmon)
   and open it as administrator. Ctrl+E to stop the initial capture and Ctrl+X to clear it.
   *File → Backing Files…* → "Use file named" on a disk with space. *Options → Select Columns…* → check
   **Duration** and **Thread ID**, leave **Time of Day**. *Options → Profiling Events…* → "Do not generate".
   Stacks are always captured (Stack tab of each event) and are only saved in PML.
2. **Filter (Ctrl+L), after Reset:** `Process Name is Cities2.exe` Include; `Operation is` Include for `ReadFile`,
   `Load Image`, `TCP Connect`, `TCP Send`, `TCP Receive`, `UDP Send`, `UDP Receive`. No `CreateFile` or
   `QueryDirectory`: the game opens ~4,300 files from `Content/Game` about 220 times each and the first capture
   (2026-11-08, 3.2 M events in 6 min) ran out of memory and crashed the game. In the toolbar: file, network and
   process/thread activity enabled; registry and profiling disabled. Then *Filter → Drop Filtered Events*.
3. **Record:** restart the PC (cold boot, like the real one) and open Process Monitor. With the game closed,
   Ctrl+X and Ctrl+E. Launch the game and note the time. Note the time of the main menu (and the time the
   save finishes loading, if one is loaded). Ctrl+E to stop.
4. **Save twice:** *File → Save…* → "All events", **PML** format (`procmon_boot.pml`, to reopen it with
   stacks and summaries) and again "Events displayed using current filter", **CSV** format (`procmon_boot.csv`), in
   `C:\Users\caay2\Documents\`. Also copy the game's `Logs` folder.
5. **Analyze:** the `files` column counts the files read; folder opens and queries only appear if the
   capture includes `CreateFile` and `QueryDirectory` (the script warns if not). `Load Image` and the network are captured to
   inspect them in Process Monitor, the script does not summarize them. Command: `python3 tools/procmon_report.py "/mnt/c/Users/caay2/Documents/procmon_boot.csv"`
   (options `--top`, `--gap`, `--bucket`). It accepts the CSV with the interface in English or Spanish.

## Capture results (2026-11-08)
Two captures with the light filter (`ReadFile`, `Load Image`, network), cross-checked with `SceneFlow.log` from a startup
without Process Monitor (16:45 → menu 17:22, 37 min; with Process Monitor also about 37 min, so it does not distort).

| Segment (since launch) | Disk | What it is |
|---|---|---|
| 0 → 2 min | 1.4 GB (Unity base assets) | engine |
| 2 → 12.7 min | nothing, no network | CPU before loading mods (between the two `LoadAssetLibraryAsync`) |
| 12.7 → 24.8 min | ~400 MB in 27 M reads (~70 B each) of the mods' `.cok` files | "Preload Mods", ECS systems, start of prefabs |
| 24.8 → 35.7 min | nothing | CPU: "Loaded 70607 prefabs in 620 s" |
| 37 min | — | main menu |
| menu → +7 min | 7 GB of PNG on a single thread | Extra Assets Importer loads surfaces: Farming Surfaces (95080) ~3 GB, UK Outdoor Tiles (95077) ~1.3 GB, G87 packs, EDT, Vanilla Terrain |

- The disk is not the bottleneck: 1.9 GB and ~2 min of summed I/O across the whole startup.
- ~23 of the 37 min are CPU with no reads; to find out what it does you need a CPU profiler (WPR/WPA) or a
  "Startup Profiler" mod; Process Monitor does not see it.
- Levers without code: fewer asset packs (70,607 prefabs) and fewer EAI surface packs (PNGs of ~85 MB).
- The unfiltered capture (`CreateFile`, `QueryDirectory`, profiling) generated 3.2 M events in 6 min and ran out of memory.

### Startup phases (2026-11-08 16:45, without Process Monitor)
Times from `SceneFlow.log` and `Modding.log` of this startup, different from the ones captured with Process Monitor (so
the minutes of each phase do not match the capture timeline); phase 10 comes from the capture after the menu.

| # | Phase | From → to | Duration | What takes the time |
|---|---|---|---|---|
| 1 | Engine | 16:45:28 → 16:46:59 | 1.5 min | Unity/Mono, ~1.4 GB of base assets |
| 2 | ECS world + asset library | 16:46:59 → 16:47:40 | 0.7 min | — |
| 3 | Gap before mods | 16:47:40 → 16:55:43 | 8 min | Pure CPU, no disk, network or log |
| 4 | Preload Mods | 16:55:45 → 17:01:31 | 5.8 min | mod `.cok` files in millions of tiny reads |
| 5 | ECS systems + mods | 17:01:31 → 17:05:51 | 4.3 min | the mods only 45 s |
| 6 | Graphics settings / VT | 17:05:51 → 17:06:07 | 0.3 min | — |
| 7 | Prefab loading | 17:06:07 → 17:16:27 | 10.3 min | CPU: 70,607 prefabs |
| 8 | Until "Boot completed" | 17:16:27 → 17:21:28 | 5 min | CPU, no log |
| 9 | Menu loading | 17:21:28 → 17:22:43 | 1.3 min | — |
| | **Main menu** | | **37 min** | |
| 10 | Extra Assets Importer surfaces | 17:22:43 → ~17:30:20 | ~7.5 min | 7 GB of PNG (Farming Surfaces + UK Outdoor Tiles, more than half) |
| | **Game usable** | | **~45 min** | |

Summary: ~23 min of unexplained CPU (phases 3, 7 and 8, require a CPU profiler), ~10 min of mods (4–5, scales
with the asset packs), ~7.5 min of surfaces (10, the easiest to trim) and ~2 min of disk I/O in total.
