# Working rules

Layout, build commands and the placement regression are described in `README.md`.
Implementation rules (licences, ECS, Find It, MapExt, in Spanish) are in `docs/implementation_rules.md`.

## Code

- Code, UI strings, logs, tests, simulator output and tools are in English. `docs/` and `CHANGELOG.md` are in
  Spanish.
- No comments in C# or TypeScript. Use clear names and small focused classes (SOLID), and remove the comments
  in code you refactor.
- `BuildingCollections/Core/` has no game dependencies and is covered by `BuildingCollections.Tests`.

## Placement changes

- Reproduce and iterate in the simulator first; the game is only for the final confirmation.
- `regress` must pass before opening the PR. Record `BETTER` lines with `regress --update` and commit the
  baseline with the fix.
- Never widen the allowances to make it pass.

## Versions

Every change to the mod bumps PATCH. Bump MINOR only when the owner asks for it. Update together:

- `<Version>` in `BuildingCollections/BuildingCollections.csproj`
- `ModVersion` and `<ChangeLog>` in `BuildingCollections/Properties/PublishConfiguration.xml`.
  `<ChangeLog>` holds only the version being published, one short line per player-visible change.
- A new entry at the top of `CHANGELOG.md` (in Spanish)

## Git

- One branch, commit and PR per version. Do not accumulate versions.
- Open the PR, have it reviewed by a Sonnet agent, fix the findings, and only then
  `gh pr merge <n> --rebase --delete-branch`, as a separate step.

## Game safety

- With the game running (`Cities2.exe`), do not deploy the DLL and do not delete or move anything under its
  `LocalLow` folder (`ModsData`, `.cache`, `Mods`).
- When reading game logs, look for errors and exceptions from the mod and report them.
