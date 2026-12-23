# Spike: zones, cells and building placement

**Date:** 2026-11-03
**Source:** decompilation of `Game.dll` (only to understand the game API) with `ilspycmd` 8.2, plus the reference repos
from `docs/implementation_rules.md`. Status: **partial**. The data model is clear, but the
real placement and the toolbar have not been tested in the game.

## Confirmed in the DLL

- **Block** (`Game.Zones.Block`): `m_Position` (float3), `m_Direction` (float2, the direction the block "faces",
  i.e. the street) and `m_Size` (int2, cells of width and depth). Each block has a `DynamicBuffer<Cell>`.
- **Cell** (`Game.Zones.Cell`): `m_State` (`CellFlags`), `m_Zone` and `m_Height`.
- Useful **`CellFlags`**: `Blocked`, `Occupied`, `Roadside`, `Overridden`, and **`RoadLeft`, `RoadRight`,
  `RoadBack`**, which indicate which sides of a cell touch a street.
- **`ValidArea`**: `int4` with the valid cell rectangle of a block.
- **`ZoneUtils`**: `CELL_SIZE = 8` (meters), `MAX_ZONE_WIDTH = 10`, `MAX_ZONE_DEPTH = 6`, and ready-made utilities:
  `GetPosition(block, min, max)`, `GetRotation(block)`, `GetCellIndex`, `GetCellPosition`,
  `CalculateCorners`, `IsNeighbor`, `CanShareCells`.
- **Building size**: `BuildingData.m_LotSize` (int2, width x depth in cells), also
  `BuildingPrefab.m_LotWidth` / `m_LotDepth`.
- **Level**: `SpawnableBuildingData.m_Level` (byte), and its zone in `m_ZonePrefab`.
- **Corner**: `BuildingPrefab.m_AccessType` (`BuildingAccessType`): `Front`, `LeftCorner`, `RightCorner`,
  `LeftAndRightCorner`, `LeftAndBackCorner`, `RightAndBackCorner`, `FrontAndBack`, `All`, `OnRoad`,
  `OnRoadArea`. Find It derives its corner filter (Left / Front / Right) from here.
- **Placement**: the tools generate temporary entities with `CreationDefinition` (prefab, owner,
  flags, `m_RandomSeed`) and `ObjectDefinition` (position, rotation, scale), as LineTool does.

## Design consequences

1. **No custom geometry is needed.** Block selection = collect the `Block`s whose outline falls inside the
   chosen area (`CalculateCorners` / `CalculateBounds`) and work with their `Cell` buffer.
2. **Cheap corner detection**: a cell is a corner cell if it has `RoadLeft` or `RoadRight` in addition to the
   front side. A building only fits in a corner if its `m_AccessType` allows it. This confirms the rule
   "corner buildings on the corners".
3. **Size and level filters come from prefab data** (`m_LotSize`, `m_Level`), nothing has to be invented,
   and the `=`, `!=`, `>`, `<` filter is pure logic, testable in tests.
4. **Size "> 2" on non-square buildings**: it is decided that width
   (`m_LotSize.x`) and depth (`m_LotSize.y`) are compared separately, just like Find It with "Lot Width" and "Lot Depth".
5. **Density = fraction of `Free` cells covered.** An `Occupied` or `Blocked` cell does not count.

## Unresolved (must be tested in the game)

- How exactly a **zonable (growable)** building is placed without painting zone. The Plop the
  Growables mod shows it can be done, but the concrete path (`ObjectToolSystem` with `CreationDefinition`)
  has to be verified with a prototype.
- How our tool appears in the game toolbar (LineTool uses Harmony).
- Whether the cells have to be marked as `Occupied` by hand or the game does it when creating the building.
- How the Find It list is linked to `GetFilteredPrefabs` via reflection (the exact signature comes from its
  code, but it has not been tested against the user's installed DLL).

## Proposed next step
Minimal prototype in the game: an empty tool that activates, reads the `Block`s under the cursor, highlights their
cells and places **one** fixed building in a cell. That closes the four open questions above before
building the rest.
