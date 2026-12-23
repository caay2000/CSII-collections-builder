# Feature: Building collections and block builder

**Date:** 2026-11-03
**Status:** Interface designed and verified in a browser harness (session 2); C# side of the interface pending. Plan revised in session 3 (see "Plan review"). See "Implementation status".

## Summary
Mod for Cities: Skylines 2 (`BuildingCollections`) with two pieces, in its own panel reached with a button in
the top bar: (1) **Collections** of buildings that are filled with whatever Find It shows and are tagged in
Find It, and (2) its own **block builder** (not connected to StreetBuilder) that, over a block or polygon,
plants random buildings from a collection, with corner buildings on the corners and normal ones on the rest.

## Problem / motivation
Find It filters very well but does not generate blocks. StreetBuilder generates blocks but forces you to pick
the buildings one by one. The goal is to filter with Find It, save the result as a collection and use it to
autogenerate blocks, and also be able to search for it in Find It.

## Closed decisions (do not reopen without reason)
- **Independent mod.** No dependency, import or relationship with Shelve It, StreetBuilder or any other
  mod. The only thing read from another mod is what Find It shows (and it is not required to be present).
- **Interface**: button in the top bar (`GameTopLeft`) that opens a floating panel with **two tabs:
  Collections and Builder**, in React/TypeScript. Design closed in session 2 (see "Interface"). The options
  page keeps only the keyboard shortcut.
- **Code criterion**: as simple as possible, reusing what the game already provides (`cs2/ui`: `Button`,
  `Tooltip`, `Dropdown`...) and only talking to other mods when needed (Find It, by reflection and
  validating). A version 100% built with game components (`Panel`, `PanelSectionRow`...) was tried and
  discarded: its appearance cannot be verified without starting the game and it depends on props that may change.
  What stays custom is the simple stuff (header, tabs, filter rows, slider) and what stays native to the game
  is only the collection dropdown and the bar button.
- **Find It tags, not the search hook.** Each collection is a Find It `#name` tag, written with
  `FindItUtil.AddTag` / `RemoveTag` by reflection. The `GetFindItSearchMethod` hook is discarded because
  Find It stores only one (`Filters.GetCustomSearchFunction = ...` overwrites) and it would clash with other
  mods that use it.
- **Building data** (size, level, corner) is read from the **game itself** (`BuildingData`,
  `SpawnableBuildingData`, `BuildingPrefab.m_AccessType`), not from Find It, so that the builder works
  even if Find It changes or is missing. Find It is only used for "add all" and the tags.
- **The Find It author will not be written to** asking for an API. We have to live with reflection and degrade it gracefully.
- **Platter is ignored** (its blocks are not touched). **Irregular blocks are in v1.**
- No "Zone space", no Undo (delete with the game's bulldozer), no zoning beforehand.

## Scope
### In scope
- **Collections** (name + list of prefabs), persisted in `ModsData/BuildingCollections/collections.json`
  (atomic write). Create, empty, delete and **remove individual buildings** (× on each card and "Remove shown").
  The Collections tab shows **one card per building** (thumbnail, name, size, level) with a search box and
  width, depth and level filters.
- **"Add all Find It items to this collection"** button: adds to the collection all the buildings of the current
  filtered Find It list (`FindItUtil.GetFilteredPrefabs()` by reflection), without duplicates and without removing
  the ones already there. It is mandatory and must exist.
- **Shift+click in Find It adds the building to the active collection** (requested by the user; **not yet
  implemented**, there was a misunderstanding in session 2). It relies on Find It's documented multi-selection
  (`SelectPrefab`, `DeselectPrefab`, `GetSelectedPrefabs`; Ctrl+click as a fallback). We have to read what Find It
  exposes before deciding how to hook it.
- **Tags**: all the buildings in the collection carry the Find It tag, and searching is done by it.
  An **already existing** Find It tag can be **adopted** as a collection (Find It reuses it without
  duplicating). When a building is removed, its tag is removed only if the mod put it there or the user adopted it.
  **`CustomPrefabData.json` is not written**: Find It keeps it in memory and rewrites it whole.
- **Block builder**:
  - Selection of a **block** (click inside a block surrounded by streets) or of a **polygon**.
  - Choice of **collection**.
  - **Width, depth and level filters** (All, 1–5) with operators `=`, `!=`, `>`, `<`. The size is compared
    by width and depth separately, like Find It (`LotSize.x` and `LotSize.y`). **No filter for zone type,
    pack, theme or DLC** (the collection is already the "good" filter; those are done in Find It). **No corner
    filter.** The interface shows them like Find It: `[op] ∨ All ∧`, and the operator only appears with a value.
  - **Density** from 1 to 100% with its own slider (the engine does not render `<input type="range">`): the goal is to
    cover `floor(free cells × density / 100)` cells (100 covers all, 50 covers half; the number of
    buildings varies according to their size). There is no 0%: with
    nothing to build, the button is disabled.
  - Buttons, from top to bottom: **Generate preview** (becomes **New combination** once generated), **Clear** (red,
    clears the selection and the preview) and **Build** (green, disabled until there is a combination). There is no
    longer "Cancel preview" or "Start selecting": opening the Builder tab activates the tool and leaving it
    deactivates it; Ctrl+B still works.
  - Transparent **preview** before building.
  - **Build** plants real buildings (like a plop). Zoning is not needed.
  - Corners: corner buildings; the rest, normal ones. If the collection has no corner buildings, the corners are
    filled with normal ones.
  - **New combination** keeps the rules (collection, filters, density) and the candidates, and draws another
    result with another seed.

### Out of scope (explicit)
- Integration with StreetBuilder, Shelve It, Platter or other mods. No importing their data.
- Patching Find It's UI.
- "Zone space" block and other StreetBuilder measurements.
- Undo last build.
- Per-building weights within a collection.
- Own computation of outlines or lots: the game's zone grid is used.
- Decoration of the block interior (trees, gardens).
- Community or network part (publishing, sharing, servers).

## Business rules and invariants
- A collection has no duplicate buildings. "Add all" adds, never replaces.
- An NxM building occupies NxM contiguous cells, with the facade toward the street (block orientation).
- Corner = cell with a street on a lateral side of the front row. Corner buildings go only there, and only if they exist.
- Building happens only on free cells (neither blocked, nor occupied, nor shared, in v1). No zone is needed.
- Density is the percentage of cells covered, not of buildings.
- The mod only removes Find It tags that it put there itself or that the user adopted.
- The result depends only on the inputs and on a seed that changes on every New combination.
- Nothing that fails (Find It missing or changed, odd data) must bring the game down: `try/catch`, a warning in
  the log and the affected function is disabled.

## Interface (decided in session 2)
Verified with a harness that runs the **real React** in a browser with a simulator of the C# side
(`BuildingCollections/UI/harness/`, see "How to work on the UI without starting the game"). Mockup published in a
private claude.ai artifact (version 7): https://claude.ai/artifact/74XQ44T9RGA3UnNFyvEVFs

- **Bar button**: `Button variant="floating"` + `Tooltip` from `cs2/ui`, added with
  `moduleRegistry.append("GameTopLeft", ...)`. Custom icon: a **tower crane** (`UI/icon.svg`). The engine
  **does not support `data:` URIs** for the icon (the default icon showed up), so the mod registers its folder with
  `UIManager.defaultUISystem.AddHostLocation("buildingcollections", dir)` and the button uses
  `coui://buildingcollections/icon.svg` (the csproj copies `icon.svg` next to the DLL). If the registration fails, the log warns.
- **Collections** (wide panel): list of collections on the left (create, "Add all Find It items", Empty and
  Delete with inline confirmation) and on the right the title, search box, width/depth/level filters and a grid of
  cards with × to remove; at the bottom "Remove shown" and a Shift+click note.
- **Builder** (narrow panel): Block / Polygon with their help text; collection with the **game's native
  dropdown** (`Dropdown`, `DropdownToggle`, `DropdownItem` from `cs2/ui`; the types declare `DropdownItem` only
  as an interface, which is why `(ui as any).DropdownItem` is used); width/depth/level filters; density; summary
  ("N of M buildings match · K lots to fill"); and the three buttons. Generate preview is disabled until
  there is a selected area and candidates; Build, until there is a combination.
- **Panel**: maximum height of the window with internal scroll (it must not be cut off).
- **Bindings contract** (group `BuildingCollections`, defined in `UI/src/bindings.ts`):
  values `panelOpen`, `toolActive`, `findItAvailable`, `selected`, `status`, and JSON in `collections`
  (`[{name, tag, count}]`), `buildings` (of the selected collection: `{id, name, w, d, level, icon}`),
  `builder` (`{mode: "block"|"polygon", widthOp/Value, depthOp/Value, levelOp/Value, density}`) and `plan`
  (`{areaSelected, previewing, lots}`). Triggers: `setPanelOpen`, `select`, `create`, `clear`, `delete`,
  `removeBuildings` (JSON with ids), `addAll`, `setBuilder` (JSON), `setToolActive`, `generatePreview`,
  `clearSelection`, `build`. Filtering of the Collections tab is done on the client.
- **State of the C# side**: `Systems/BcUISystem.cs` exists (old bindings: `filters`, `setFilters`,
  `toggleTool`) with the old contract; **it has to be adapted to the new contract above**.

## How to work on the UI without starting the game
Game startup takes ~26 min to reach the menu (and ~56 min until Extra Assets Importer finishes), so
the UI is verified outside. In `BuildingCollections/UI/`:
- `harness/run.sh <folder>`: builds the harness (webpack, with `cs2/api`, `cs2/ui` and `cs2/modding` replaced
  by simulations in `harness/`), generates `harness/dist/harness.html` and takes screenshots with Playwright's
  Chromium (`~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome`). Hashes: `#builder`, `#builder-demo`,
  `#builder-picker`. `harness/backend.ts` simulates the C# (collections, selection, preview).
- `npx webpack` (with optional `BC_OUT`) builds the real module into `Mods/BuildingCollections/` (`.mjs` + `.css`);
  `dotnet build -p:Deploy=true` deploys the DLL and the icon. With the game open the DLL stays locked.
- The harness **does not reproduce the real appearance** of the `cs2/ui` components; that is only seen in the game.
- A circular import `backend → bindings` broke the harness (TDZ); the simulator defines its own values.
- The SCSS `rem` values are mapped in the harness to `calc(N * var(--u))` so that zooming is possible.

## Findings from session 2 (so they are not repeated)
- **The click did not reach the tool**: `ToolBaseSystem.UpdateActions()` is `private protected` and empty in the
  base; the game's tools enable `applyAction`, `secondaryApplyAction` and `cancelAction` there. An external mod
  cannot override it, so `BlockBuilderToolSystem.OnStartRunning` now does
  `applyAction.shouldBeEnabled = true` (and the other two). Fixed in the code, **untested in the game**.
  The cause was deduced from the log: there was "Tool activated" but no `[probe` line.
- **Protection against `Condemned`** (from ApartmentPlan, no licence, only read): growable buildings
  (`SpawnableBuildingData`) built without zoning are marked `Condemned` and demolished. `Condemned` and the
  notification icon must be removed from our own entities before the native consumer, and the
  list of own entities must be persisted (buffer remapped on save). **Requirement for the real Build.** Plop the Growables
  (Apache-2.0) does the same and can be adapted with attribution.
- **Real placement**: entity with `CreationDefinition { m_Prefab, m_RandomSeed }` + `ObjectDefinition
  { m_Position, m_Rotation, m_Probability = 100, m_PrefabSubIndex = -1, m_Scale = 1, m_Intensity = 1,
  m_ParentMesh = -1 }` + `Updated`; the game generates the preview (`Temp`) and the error checks;
  explicit Apply. Cycle: delete definitions, create, wait a few frames, validate, Apply. Height with
  `TerrainUtils.SampleHeight` and `TerrainSystem.GetHeightData()` (read-only, compatible with MapExt2).
  Long work spread over frames with coroutines.
- **Real size of a building**: `BuildingData.m_LotSize` and `ObjectGeometryData.m_Size`.
- **Find It filters**: they are a `Filters` class (public properties: `LotWidthFilter`, `LotWidthSign`,
  `BuildingLevelFilter`, `SelectedZoneType`, `SelectedAssetPacks`, `SelectedTheme`, `SelectedDlc`...) over its own
  `PrefabIndex`. Its React panel cannot be embedded (another mod, no licence). Packs, themes, DLC and
  zones come from game data (`AssetPackPrefab`, `ThemePrefab`...), in case they are ever wanted.
- **Polygon selection** (idea from ApartmentPlan and Parking Lot Tool, GPL, ideas only): 8 m snap, closing at
  12 m, dotted guides with `OverlayRenderSystem.Buffer.DrawLine`.
- **Optional integration by reflection**: check signatures and fields before using and disable if they do not match.
- Failures from other mods that show up in the log and **are not ours**: `ExtraLib.Debugger.Logger.Info` blows up
  inside `UnityLogger.Internal_WriteStream` (Extra Assets Importer, ExtraNetworksAndAreas); "Duplicate prefab ID"
  warnings. See `docs/startup_analysis_261103.md` for the slow startup.

## Implementation status (end of session 2)
Code in `BuildingCollections/` (net48, compiles without warnings), tests in `BuildingCollections.Tests/` (23 pass).
In the game it was tested (session 2): the mod loads, collections are created, filled, emptied and deleted fine, "Add all
Find It items" works (tags included) and the button and the panel appear. **Not yet deployed**: the click fix,
the crane icon and the new bindings contract (the game was open).

| Piece | Status |
|---|---|
| `Core/` pure logic: filters `=,!=,>,<`, collections without duplicates, `GridPlanner` (corners, density, seed) | Done and with tests |
| `CollectionStore` (atomic JSON), `CollectionService` (create, add all, empty, delete) | Done, untested in game |
| `FindItBridge` (reflection: filtered list, all by name, tags) | Done, untested in game |
| Options page (collections, filters, density, Ctrl+B) | Done, **temporary** |
| `BlockBuilderToolSystem` (probe: reads blocks and cells under the cursor, ignores Platter, logs the plan) | Done, untested in game. **Builds nothing** |
| React panel (`UI/`): final design with browser harness | Done and reviewed by the user. In the game only the first version was seen |
| `BcUISystem` with the new contract (buildings with thumbnail, `removeBuildings`, `setBuilder`, `plan`...) | **Pending (next step)** |
| Crane icon and `AddHostLocation` in `Mod.cs` | Done, untested in the game |
| Click fix (input actions enabled) | Done, untested in the game |
| Shift+click in Find It adds to the active collection (documented multi-selection) | Pending |
| Building data from the game (not from Find It) | Pending (today the probe takes them from Find It) |
| Preview and Build with real buildings | Pending, depends on the probe log |
| Validate the shape of Find It's methods before calling them | Pending |

## Plan review (session 3, 2026-11-04)
Review of the spec and of the code done in session 2, checked against the decompiled `Game.dll` and `Colossal.UI.dll`
and against the code of Find It and Plop the Growables. The UI **does not change**: everything below is on the
C# side or in the workflow.

### How to reduce restarts (checked in the DLL)
- **The UI hot-reloads** if the game starts with the launch option **`--uiDeveloperMode`**
  (Steam → Properties → Launch options). `UIManager(developerMode)` enables `liveReload` and the Coherent
  debugger. **Local** mod folders are registered as `ui-mods` with watching (`isLocal`), and a
  change in a `.js`, `.css` or `.html` reloads the whole UI page. The C# bindings stay alive.
  - Note: **`.mjs` does not count as a page** (`IsPageFileExtension` only accepts `.js`, `.css` and `.html`), and
    webpack does not rewrite files that do not change. After `npx webpack` you have to wait about 2 s and run
    `touch BuildingCollections.css` to force the reload.
  - The debugger (`http://localhost:9444` from Chrome) shows the game's real DOM: the appearance of
    `Dropdown` and `Button` from `cs2/ui` can be reviewed and tweaked live.
  - The DLL is **not** reloaded: every C# change costs a startup. That is why every startup has to carry
    as much C# as possible and log everything needed for the next step.
- **A development playset** with only this mod and Find It (without Extra Assets Importer or asset packs).
  That way startup drops from about 26 min to a few minutes; the local mods in `Mods/` load all the same. It is tested
  in a new, small city with base-game buildings. The full playset is used only for the final
  compatibility test.
- **Doubtful parameters in a JSON that is re-read on every action**
  (`ModsData/BuildingCollections/dev.json`): `CreationFlags`, height offset, frames to wait
  before applying, block search tolerance, log detail level... If something goes wrong, it is
  fixed without recompiling.
- To change save game there is no need to restart: go back to the menu and load another one. The C# caches must
  be rebuilt when loading a save (`OnGameLoadingComplete`).
- The logs (`Logs/BuildingCollections.log`, `UI.log`) are read from WSL without user intervention.

### Problems found (C# side)
1. **Shift+click in Find It would not work as planned.** Find It's multi-selection
   (`FindItUISystem.MultiSelect.cs`) is only activated if **our tool is the active one**, and then
   Ctrl+click **toggles** (removes if it was already there) and Shift+click selects a **range** from the last click,
   deselecting whatever falls outside. If `GetSelectedPrefabs` returned the collection, a Shift+click
   would **empty part of the collection**. Also, when Find It is opened with "Select prefab on open", it activates the
   object tool and ours stops being active.
   **Proposal:** do not implement that contract and listen to `ToolSystem.EventPrefabChanged`. Find It (and the game's
   asset menu) fire that event when a building is clicked. If Shift is pressed
   (`Keyboard.current`, the reference to `Unity.InputSystem` has to be added), the panel is open and a
   collection is chosen, the building is added to it and tagged. It does not depend on Find It and the UI text
   remains true. Side effect: the building stays on the cursor, as with a normal click. The default tool
   must not be restored, because Find It closes its panel when it detects that.
2. **Valid cells miscalculated** (`BlockBuilderToolSystem.IsFree`, `BuildGrid`): the game only uses the
   cells inside `ValidArea.m_Area` (x in `[x, y)`, depth in `[z, w)`) **and** with `CellFlags.Visible`
   (`ZoneSpawnSystem`). The current code counts as free the cells outside the valid area or invisible
   (covered by another block or by the street), and the planner would put buildings there. The useful width for
   corners is also that of the valid area, not `m_Size.x`.
3. **Row 0 always faces the street** (`CellBlockJobs` and `CellOverlapJobs` set `Roadside` at `y == 0`, and
   `ZoneUtils.GetPosition` / `GetCellPosition` assume it). The `frontRow` / `flip` heuristic is unnecessary; it is kept only
   as a check in the log.
4. **"Block" is not defined in the code.** A block surrounded by streets is several `Block`s (one per street
   segment and side). The current probe takes the blocks whose center is less than 48 m from the click, which mixes
   blocks from the other side of the street and leaves out those of a large block. **Proposal:** start from the block
   that contains the click (`ZoneUtils.CalculateCorners` + point in quadrilateral) and extend by flood fill to the
   blocks whose outlines touch or overlap (same street side), searching with `Game.Zones.SearchSystem`
   (rule R11.2) instead of walking through all the blocks.
5. **Placement recipe**: the good reference is not LineTool but the game's own `ZoneSpawnSystem.Spawn`.
   It uses the position `ZoneUtils.GetPosition(block, lotMin, lotMax)`, the rotation `ZoneUtils.GetRotation(block)`
   and the height `BuildingUtils.CalculateFrontPosition` + `TerrainUtils.SampleHeight` + `m_PlacementOffset`,
   limited by `Cell.m_Height`. It also creates separate definitions for the building's **sub-areas and sub-nets**
   (`OwnerDefinition`). Without them, access paths and lots would be missing. For the preview: without
   `Permanent` (`Temp` entities); to build: `applyMode = Apply`. **Without `CreationFlags.Construction`**,
   see point 6.
6. **Plop the Growables is installed** in the user's playset. It disables the game's `ZoneCheckSystem` and
   protects "plopped" buildings, which are those without `UnderConstruction` or `SpawnedBuilding`. With
   `Construction` our buildings would go through construction and PtG would treat them as grown (and demolish them). Without
   it, PtG already protects them, but the mod must protect itself. **Proposal:** instead of a persisted and remapped
   list of entities, give our buildings an empty `IEmptySerializable` component (like PtG's
   `PloppedBuilding`, Apache-2.0) and a system in `ModificationEnd` that removes `Condemned` and their icon from them.
   `ZoneCheckSystem` is not disabled (it would clash with PtG). Our own protection is tested in the development playset
   **without PtG**, and coexistence with PtG in the full playset.
7. **Tool and tab out of sync**:
   - Right click (`cancelAction`) today **exits** the tool, but the UI says "Right click: clear" (in
     polygon, "undo last point"). The Builder tab stays open with the tool off, and it is not reactivated
     until the tab is changed. It is changed to what the UI says: clear the selection or the last point.
   - `setToolActive(false)` should only go back to the default tool **if the active one is ours**. If
     the user picked up a road, closing the panel must not take it away.
   - Ctrl+B turns the tool on without the panel. **Proposal:** make Ctrl+B open or close the panel (without choosing a
     tab).
8. **Bindings performance**: `BcUISystem.OnUpdate` serializes `collections` to JSON **on every
   frame**. With `buildings` (hundreds of entries with thumbnails) it would be expensive. It must update only when
   something changes, with a "dirty" flag.
9. **Building data from the game**:
   - Index name → (entity, `BuildingPrefab`) with a `BuildingData` + `PrefabData` query.
   - There are 306 "Duplicate prefab ID" warnings: the first one is kept and how many are repeated is logged.
   - Extra Assets Importer **finishes loading assets about 30 min after** the menu: the index must be
     rebuilt if the number of prefabs changes (or when a collection is chosen) and tolerate names not yet loaded
     (they are shown as "not loaded", not deleted).
   - Thumbnail: `Game.UI.ImageSystem.GetThumbnail(prefab)` (static; returns the icon or
     `thumbnailUrl?width=128&height=128`).
   - Level: `SpawnableBuildingData.m_Level` (0 if not a growable).
   - Corners: `m_AccessType` converted to `CornerKind`, with a unit test of the mapping (`All`, `FrontAndBack`,
     `OnRoad`...).
10. **Settings not persisted**: `SelectedCollection`, filters and density are assigned without `ApplyAndSave()`, so
    they are lost on restart. The mode field (block or polygon) is missing.
11. Minor:
    - `CollectionStore.Save` deletes and moves the file (there is an instant without it): use `File.Replace`.
    - `mod.json` is not deployed (the log says `m_ModuleId: null`): copy it next to the `.mjs`.
    - Define `plan.lots`: number of lots in the preview, or of free front cells before
      generating it.

### User decisions (session 3)
- Shift+click via `EventPrefabChanged`: accepted that the building stays on the cursor.
- Launch options: `-developerMode --uiDeveloperMode`.
- "Development" playset: Find It, Asset Icon Library, Unified Icon Library, Skyve, Images (local), Move It,
  Better Bulldozer and Building Collections. For startup 1, **Plop the Growables** (to test
  our protection) and **Anarchy** (hides preview errors) are disabled.
- Code at https://github.com/caay2000/CSII-collections-builder (MIT).

### Done in session 3 (compiles, 38 tests, deployed; untested in the game)
- `BcUISystem` with the new contract, sending only on change, settings saved with `ApplyAndSave()`.
  `setToolActive(false)` only removes our tool and Ctrl+B opens or closes the panel.
- `PrefabCatalog`: data and thumbnail (`ImageSystem.GetThumbnail`) from the game. It is rebuilt if the
  number of prefabs changes, and names not loaded are shown as "(not loaded)".
- Shift+click (`EventPrefabChanged` + Shift), `removeBuildings` and name → id cache from Find It.
- Tool (`BlockBuilderToolSystem : ObjectToolBaseSystem`):
  - Click: selects the block by flood fill (`Core/Geometry.cs`, `BlockGrouping`), with highlight.
  - Right click: clears the selection.
  - Grid with `ValidArea` + `Visible`.
  - Preview with the game's `CreateDefinitions`, position and rotation from `ZoneSpawnSystem` and height with
    `CalculateFrontPosition`.
  - Build with `applyMode = Apply`; it does not apply if there are errors, unless that is disabled in `dev.json`.
- `BuiltGuardSystem`: used to mark `BcBuilt` (`IEmptySerializable`) and remove `Condemned` and its icon; since 0.3.4
  it only logs the state of the buildings after the wait (the protection is Plop the Growables', and in 0.3.6
  `BcBuilt` was removed).
- `dev.json` (`DevConfig`): `BlockTouchTolerance`, `ClickSnapDistance`, `SwapCornerSides`, `RequireNoErrors`,
  `UsePlacementOffset`, `LogCells` and `ReportAfterFrames`.
- `UI/deploy-ui.sh` builds the UI and touches the `.css` for hot reload.
- Left for startup 2: polygon mode (today it uses block selection) and removing the temporary options from
  `Settings.cs`.

### Startup 1 (2026-11-04, Development playset): results
- **Startup**: menu in 11 min (before 26.7).
  - There are 4.3 min with nothing written to any log before Paradox Mods is registered, and 3.5 min after the prefabs load.
    In total the game reads **137 GB** from disk (`.cache` takes 81 GB, with 948 downloaded packages, although only
    10 are active).
  - Unproven hypothesis: the game walks through the downloaded packages, not the active ones. To check it you have to
    start with fewer subscriptions.
  - The playset's mods load in under 2 s.
- **Works in the game**:
  - Collections: create, delete, remove buildings, "Remove shown" and Shift+click.
  - Builder: block selection with highlight, preview, New combination and Build.
  - Protection against `Condemned` without Plop the Growables (21 of 21 still standing). For an instant the abandonment
    icon is seen; with PtG it does not happen, because it replaces `ZoneCheckSystem`.
  - UI hot reload.
- **Fixed afterwards** (C#, pending startup 2):
  - Selection by visible cells (`FloodByCells`, 8 m threshold + `BlockTouchTolerance`) and real outline.
  - Polygon mode.
  - `Shared` cells used, with footprints of what is planned and 5 test points per cell.
  - Corners with exact access, like `ZoneSpawnSystem`: a "left and right" building only when there is a street on
    both sides and it fills the width.
  - Find It tags queued (`TagQueue`) and id cache once per operation: deleting took 10-20 s.
  - Clone collection and density in steps of 10.
  - Reactivate the tool when coming back from another (for example, after building a road).
  - A click outside a zone cell selects nothing (`ClickSnapDistance = -1.5`).
- **UI** (already hot-deployed):
  - Find It-style cards: size and level on the first line and readable name below.
  - Own dropdown; the native one came out white.
  - Stacked collection buttons and visible labels on the fields (Gameface does not render `placeholder`).
  - `Scrollable` from `cs2/ui` so that the scroll bar is visible.
  - Draggable panel, fixed width (700) and with the Collections tab at most 70% of the height.
  - Remembers the last tab.
- **The user's `dev.json`**: it already existed with old values, which take precedence over those in the code. It was set by hand to
  `BlockTouchTolerance = 4` and `ClickSnapDistance = -1.5`.
- **Pending**:
  - Startup 2, to test everything on the C# side.
  - UI redesign with Claude Design (the user proposes it for another day; maybe Builder in two columns).
  - Resizing the panel: discarded for now.
  - Startup 3 with the full playset (PtG, Extra Assets Importer, MapExt2).

## Implementation plan (revised in session 3)
Code rules: `docs/implementation_rules.md`. References: the game's `ZoneSpawnSystem` (read-only) for
placing, LineTool-CS2 (Apache) for the preview and apply cycle, and Plop the Growables (Apache) for
`Condemned`.

**Before startup 1, without the game** (everything with `try/catch` and tests of the pure logic):
1. Fix the C# side of the UI: the new `BcUISystem` contract (points 7, 8 and 10), building data
   from the game (9), `removeBuildings` and Shift+click via `EventPrefabChanged` (1).
2. Block selection by flood fill from the clicked block (4), with valid cells (2, 3) and highlight with
   `OverlayRenderSystem`.
3. Preview and Build following the game's recipe (5), with the own component and the protection against
   `Condemned` (6), and `dev.json` with the doubtful parameters.
4. Diagnostic log: the collected blocks with their `ValidArea`, the cell map, the corners, the plan, the created
   entities and their state after a few seconds (`Condemned`, `UnderConstruction`).

**Startup 1** (development playset, `--uiDeveloperMode`, new city):
- Check the icon, the panel, the native dropdown, creating, filling and removing collections, and Shift+click.
- Check the click on the block, the highlight, the preview, New combination and Build.
- Wait for the simulation to pass the zone check and confirm that our buildings are not demolished.
- UI failures are fixed **in the same startup** with hot reload; placement ones, where possible, with
  `dev.json`.

**Startup 2:** C# fixes that come out of startup 1, plus polygon mode (closing the polygon and
overlaps between grids with `CellFlags.Shared` / `ZoneUtils.CanShareCells`). Remove the temporary options from
`Settings.cs`.

**Startup 3** (full playset): coexistence with Plop the Growables, collections with late-loaded Extra Assets
Importer assets, MapExt2 at 57 km with a block far from the center, and Find It absent (can also be
tested in the development playset).

Tests: pure logic in `BuildingCollections.Tests`; the rest, in the game and through the log.

## Open questions / risks
- **Reflection on Find It** (`GetFilteredPrefabs`, `AddTag`, `RemoveTag`, `AllPrefabs`): not a documented API.
  Mitigation: validate signatures, `try/catch`, degrade, and the documented multi-selection as a fallback.
- **Find It has no licence**: it is read to understand, its code is not copied.
- **Reusing Shelve It code (MIT)**: the user allows copying with critical review and attribution, but
  without dependency or relationship with that mod. It must be reviewed line by line (it has bugs that the user will point out
  if code is imported) and not copied mindlessly. Candidates: button structure (`ToolbarButton`), panel
  host, webpack configuration and browser preview mode. Do not copy anything community or network related.
- **Bar button**: resolved in the design (`moduleRegistry.append("GameTopLeft", ...)`); the tool
  is activated from C# with the `setToolActive` trigger / Ctrl+B. Untested in the game.
- **Real building placement** (entities, cell occupancy, services and network): unverified.
- **Cell orientation**: it is assumed that the front row is the one with the most `Roadside` cells and that the index is
  `y * m_Size.x + x` (checked in `ZoneSpawnSystem`). To be confirmed with the log.
- **Irregular blocks**: each street generates its grid, and at the corners they overlap. Resolve overlaps.
- **What "nothing fits in the block" means**: warning and Build button disabled.
- **Platter blocks**: detected by the block's owner, checking the type name.
- **MapExt2 compatibility**: no Harmony on `TerrainSystem`, `BaseCellMapSystem`, `WaterSystem` or
  `AirwaySystem`; do not assume the map size.
- Every game update can change internal classes.
