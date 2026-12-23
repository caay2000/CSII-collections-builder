# Implementation rules — Cities: Skylines 2 mods

**Date:** 2026-11-03
**Source:** 61 CS2 repos (cloned with `--depth 1`) by JadHajjar (Find It, RoadBuilder...), algernon-A,
yenyang, krzychu124, AlphaGaming7780, bruceyboy24804, **lucarager** (Platter, Network Tools and 10 more) and
**Noel-leoN** (MapExt2). The counts in sections 3 to 6 were computed over the first 47 repos. The numbers are "repos that use the pattern / 47" unless stated otherwise,
counted with `grep`. A rule that appears in few repos is marked as **opinion**, not as a norm.

> Notice: I could not verify who uses AI and who does not. These rules come from what the code does.

## 1. Licences: what can be reused

| Licence | Repos | What we can do |
|---|---|---|
| MIT | yenyang (11 of 12), JadHajjar (RoadBuilder, ZoneColorChanger, HardMode...) | Reuse with copyright notice |
| Apache 2.0 | algernon-A (all 7 CS2 repos cloned) | Reuse with notice and NOTICE file |
| MIT | blinkone: Shelve It (can be copied with critical review and attribution) | Reuse with copyright notice |
| MIT | lucarager: Network Tools, LucaModsCommon, RealismTweaks, AssetMenuTweaks, Stats, SubElementManager, RoadWearToggle, BetterButtons, BetterDevMenu | Reuse with copyright notice |
| **No licence** | Find It, PrefabUpdateMod, **Platter**, Clearance, DebugUtils, **MapExt2**, bruceyboy24804 (all), krzychu124 (all), AlphaGaming7780 (all), TopoToggle | **Read only to understand.** Do not copy code |

- **R1.1** We read everything, but we copy code only from MIT or Apache repos, with attribution in the file.
- **R1.2** From repos without a licence we take only ideas and data formats, and the code is written from scratch.

## 2. Project and build

- **R2.1** Target `net472` (19 repos) or `net48` (7), `LangVersion` 9. Our csproj (net48, LangVersion 9)
  is within the norm.
- **R2.2** The community norm is to import `Mod.props` and `Mod.targets` using the user variable
  `CSII_TOOLPATH` (33 repos). It only works on Windows. Our csproj for WSL is a conscious deviation:
  it is for development, and packaging and publishing are done on Windows with the official
  toolchain.
- **R2.3** Code and resources in a single project with folders: `Systems/`, `Domain/`, `Utilities/`,
  `Locale/`, `UI/` (Find It pattern). The algernon-A repos add `Config/References.csproj`.

## 3. Entry point (`IMod`)

- **R3.1** A `Mod : IMod` class with `OnLoad(UpdateSystem)` and `OnDispose()` (44/47).
- **R3.2** A static `ILog` created with `LogManager.GetLogger(...)` (45/47). Everything is logged to
  `Logs/<ModName>.log`, which already works in our mod.
- **R3.3** Settings with a class that inherits from `ModSetting` (41/47), with `SetDefaults()` (39/47), registered
  in the game's options screen.
- **R3.4** Texts with `AddLocaleSource` or `IDictionarySource` (29/47). No hardcoded texts in the UI.
- **R3.5** The mod must not break the game: errors caught and logged in `OnLoad`, and graceful
  degradation if an integration fails. For other mods, reflection is used (`GetMethod`, `Assembly`) and never a
  hard reference (19 repos, among them Find It, RoadBuilder and Traffic).

## 4. ECS systems

- **R4.1** Systems that inherit from `GameSystemBase` (40/47), registered with
  `updateSystem.UpdateAt<T>(SystemUpdatePhase.X)` or `UpdateAfter` / `UpdateBefore` (38/47).
- **R4.2** Heavy logic in jobs (`IJobChunk` / `IJobEntity`, 12/47), with `[BurstCompile]` (17/47). Entity
  changes are deferred with `EntityCommandBuffer` (12/47) and a barrier
  (`ToolOutputBarrier` / `ModificationBarrier`, 14/47).
- **R4.3** Prefabs are resolved with `PrefabSystem` (34/47), not with manual lookups.
- **R4.4** Harmony (22/47) only when there is no other way. LineTool uses it only to hook its button onto the
  toolbar. **Opinion:** prefer ECS and game APIs and use Harmony as little as possible.

## 5. Tools with selection and preview

Pattern from `LineTool-CS2` (Apache) and `Traffic`, which we will use as the main reference:

- **R5.1** A tool that inherits from `ToolBaseSystem` (17/47), or from `ObjectToolBaseSystem` if it places
  objects. `toolID`, `InitializeRaycast()`, `GetPrefab()` and `TrySetPrefab()` are overridden.
- **R5.2** The raycast is configured with `m_ToolRaycastSystem` (16/47) and its `typeMask`.
- **R5.3** Input goes through the game's `applyAction` and `cancelAction`, and custom actions are
  `InputAction`. Click applies, right click cancels.
- **R5.4** Placing real objects = generating `CreationDefinition` + `ObjectDefinition` in a job
  (`CreateDefinitions`), in temporary mode for the **preview**, and applying for real when Build is pressed.
  LineTool includes `m_RandomizationEnabled` and `m_FixedRandomSeed`, which is exactly the pattern we need
  for "same candidates, different result".
- **R5.5** Selection overlays (cells, polygon) are drawn with `OverlayRenderSystem` (13/47).
- **R5.6** Before adding a tool of our own we must look at how LineTool and Traffic make it
  appear in the toolbar. It is an **open question** (see `feature_261103`).

## 6. UI

- **R6.1** The UI talks to C# through bindings: `ValueBinding<T>` / `GetterValueBinding` (25/47) and
  `TriggerBinding` (24/47), inside a `UISystemBase` (25/47) or `ExtendedUISystemBase` (13/47).
- **R6.2** Only 9 repos ship their own UI in TypeScript/React (`package.json`), among them LineTool and
  Traffic. The others use the game's native UI or settings. **Opinion:** for a floating panel with
  lists, filters and buttons, TypeScript/React is the reasonable choice, but it adds Node and webpack to the toolchain.
- **R6.3** Each view has a `*UISystem` with the logic and a presentation-only panel. Find It splits
  its system into partial files (`.Setup`, `.Bindings`, `.Methods`, `.Tags`).

## 7. Integration with Find It (the rule that affects us most)

Find It is open source but **has no licence** (R1.2), and it ships an official integration. Facts:

- **R7.1** It has three documented APIs, with no hard dependency. They are enabled by exposing public static
  methods on our `IMod` class or on our tool, and Find It finds them by reflection.
- **R7.2** **Multi-selection:** if our tool (`ToolBaseSystem`) exposes `SelectPrefab`,
  `DeselectPrefab` and `GetSelectedPrefabs`, Find It allows Ctrl+click and Shift+click and highlights the selection.
  It is the **documented** way to bring buildings chosen in Find It into our tool.
- **R7.3** **Picker:** `SetFindItPrefabSelector(Func<Type,string,Task<PrefabBase>>)` opens the Find It
  selector and returns a prefab. It is not suitable for "add all".
- **R7.4** **Filtered list and tags:** Find It has `FindItUtil.GetFilteredPrefabs()` and
  `FindItUtil.AddTag(int id, string tag)` as public static methods, but they are **not a documented
  API**. They can be called by reflection, with `try/catch` and a plan B. They can change without notice.
- **R7.5** **Do not write `CustomPrefabData.json` from outside.** Find It keeps it in memory and
  rewrites it entirely when saving (`SaveCustomPrefabData`), so our changes would be lost or
  corrupted. Tags are written through Find It's `AddTag` / `RemoveTag`, or not written at all.
- **R7.6** Tags are normalized: spaces and `#` are removed, and spaces become hyphens
  (`NormalizeTag`). An already existing tag is reused (case-insensitive comparison), which
  allows **adopting existing tags** with no extra effort.
- **R7.7** Find It already filters by lot width and depth, level, corner type (`BuilderCornerOption`)
  and zone. A building's size, level and corner data come from its `Options` classes and from
  `PrefabIndex`, so there is no need to invent them.

## 8. Testing and quality

- **R8.1** Almost no mod has tests (2 projects by AlphaGaming7780), with one clear exception:
  **Platter** has `Platter.Tests` (unit tests for geometry and parcel utilities) and in-game
  integration tests (`VerifyPlatterLoadTest`, `VerifyParcelBehaviorTest`, a `TestRunner` and debug
  saves). It is the model to imitate.
- **R8.2** We separate the pure logic (filters with `=`, `!=`, `>`, `<`, density, corner
  distribution, seed) into a test project with no game dependencies. Whatever touches ECS is verified in the
  game, with the log as evidence.
- **R8.3** Each feature is validated in the game before being accepted, and the result is recorded.

## 9. User data

- **R9.1** Own data in `ModsData/<ModName>/` (as we already do). JSON format with a schema
  version, so it can be migrated.
- **R9.2** Atomic writes: a temporary file is written and renamed (Find It does it this way).
- **R9.3** Data from other mods is never touched except through their API (R7.5).

## 10. Compatibility with game updates

- **R10.1** Without a stable API, every game patch can break whatever uses internal types. Any use of
  internal `Game.*` is concentrated in a few files, to limit the damage.
- **R10.2** Every integration by reflection checks that the method exists, and if not, disables the feature and
  logs a warning.

## 11. Contributions from Platter and Network Tools (lucarager)

Platter is the mod closest to ours: it works with real zone blocks and cells. It has **no licence**,
so it is read only. Network Tools and LucaModsCommon are MIT.

- **R11.1** Platter **creates its own `Block`s** for its parcels (`P_GenerateZonesSystem`), with its
  `ParcelSubBlock` component, and marks them so the game treats them as normal zones. That is, the
  game grows buildings on them. For us it means that, when collecting blocks, we must decide whether
  Platter's are included or ignored (open question in the spec).
- **R11.2** It reads existing blocks with `Game.Zones.SearchSystem` (`AddSearchTreeReader`) instead of
  iterating over all entities. It is the correct way to search for blocks by area.
- **R11.3** Structure of a large mod: `Components/`, `Systems/` by topic (`Roads/`, `Tool/`, `Parcels/`,
  `Blocks/`, `UI/`), `Prefabs/`, `Patches/`, `Utils/`, `Constants/`, `L10n/`, `Settings/`. Systems
  inherit from its own base (`PlatterGameSystemBase`) and large jobs are split into partial files
  (`P_RoadConnectionSystem.*Job.cs`).
- **R11.4** Logging that works inside Burst jobs (`BurstLogger`) and a logger with a per-system prefix
  (`PrefixedLogger`).
- **R11.5** Access to the game's private fields with *accessor* classes in `Patches/Accessors/`, not with
  scattered reflection. The Harmony patches (`ToolSystemPatch`, `MarkerPatches`) are isolated in `Patches/`.
- **R11.6** React/TypeScript interface with the C# part of the UI system (`P_UISystem`), just like
  Network Tools. Both are described by their author as "C# (Unity ECS, Burst) with React/TypeScript UI".
- **R11.7** It has things in common with other authors (it thanks yenyang and krzychu124 in its credits): they are a
  small community that shares patterns, so names and structures repeat across projects.

## 12. Compatibility with MapExt2 (Noel-leoN) and other large mods

MapExt2 extends the map up to 57 km and rewrites game systems. It has **no licence** (read only).

- **R12.1** MapExt applies Harmony to `BaseCellMapSystem` (196 patches), `TerrainSystem` (15),
  `WaterSystem` (6), `TerrainPanelSystem`, `AirwaySystem`, `MenuUISystem`, `SnowSystem`,
  `ServiceCoverageSystem` and the water systems. It also replaces economy and demand systems
  (`ReBurstSystem`). **It does not touch zones, buildings or object tools.**
  **Rule:** we do not apply Harmony to any of those classes.
- **R12.2** The map size is not assumed. No constants like 14336 m: terrain limits and heights are
  always requested from the game (`TerrainSystem`), because they change with MapExt.
- **R12.3** With MapExt, the map extremes lose floating-point precision. It does not need handling
  in v1, but we must not fail if a block is far from the center.
- **R12.4** MapExt has a load-time conflict detector (`ModConflictDetector`) and warns on
  screen. Our mod must not end up on its list: we avoid touching `EconomyParameterData`, demand, rents
  and `BuildingPropertyData`.
- **R12.5** Mandatory compatibility test before accepting a version: start the game with
  MapExt active in 57 km mode, load a save, use the tool on a block far from the center and check the
  log of both mods.

## 13. Integration with Find It: lessons from Shelve It and final decision

- **R13.1** Find It stores **a single** search hook (`Filters.GetCustomSearchFunction = ...`): if two mods
  expose `GetFindItSearchMethod`, the last one to register overwrites the other. **Decision:** we do not use that hook.
  Collections are exposed as Find It `#name` tags (`AddTag` / `RemoveTag` by reflection), which
  Find It manages on its own and do not clash with anyone.
- **R13.2** Before calling another mod's method by reflection, **its shape is validated** (name, number and type
  of parameters, return type) and a warning is logged once if it does not match. Shelve It does it with
  `SearchUtil.SearchCheck`, and it is a correct pattern. If it does not match, the feature is disabled.
- **R13.3** Building data (size, level, corner) is read from the game, not from Find It.
- **R13.4** There is no dependency, import or relationship with Shelve It. If its code (MIT) is copied, it is reviewed
  line by line, attribution is added in the file, and everything network- and community-related is avoided.
