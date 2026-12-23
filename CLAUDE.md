# Working rules

Layout, build commands and the placement regression are described in `README.md`.
Implementation rules (licences, ECS, Find It, MapExt) are in `docs/implementation_rules.md`.

## Code

- Code, UI strings, logs, tests, simulator output, tools, `docs/` and new `CHANGELOG.md` entries are in English. Older
  changelog entries are in Spanish and stay as they are.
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
- A new entry at the top of `CHANGELOG.md` (in English)

## Git

- One branch, commit and PR per version. Do not accumulate versions.
- Open the PR, have it reviewed by a Sonnet agent, fix the findings, and only then
  `gh pr merge <n> --rebase --delete-branch`, as a separate step.

## Game safety

- With the game running (`Cities2.exe`), do not deploy the DLL and do not delete or move anything under its
  `LocalLow` folder (`ModsData`, `.cache`, `Mods`).
- When reading game logs, look for errors and exceptions from the mod and report them.

## What has been done and why

Public on Paradox Mods (ModId 166507) since 2026-11-11. History in `CHANGELOG.md`.

- Building collections (from Find It or the game menu) and a block builder: to fill city blocks with a chosen set
  of assets without placing them one by one.
- Placement logic lives in `Core/`, so it can be tried in tests and in `BuildingCollections.Simulator` without
  restarting the game. `regress` keeps a corner fix from making another case worse.
- Find It is used through reflection only: it is optional and has no licence.
- Automatic angled corner buildings (45/63/117/135°) were removed in 0.3.16: they came out crooked and the preview
  went from 20 to 420 ms. Do not bring them back unless asked.
- Open corners (above 100°, up to 150°): a pair of buildings is reserved before the fill (0.3.31). Up to 100° the
  corner keeps one corner building unless a pair covers clearly more (0.3.34).
- No sidewalk gaps between buildings; leftover space goes at the end, at the corner.
- There are real users: keep `collections.json` and settings backward compatible.

## Pending

- Fences and gardens: idea written up in issue #19 (closed on 2026-12-05, not started).
- Evaluate Unsquare for corners (GPL: integrate through reflection, do not copy code).
