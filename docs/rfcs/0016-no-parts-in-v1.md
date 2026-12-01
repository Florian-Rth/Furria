---
rfc: 0016
title: No dance parts in v1
status: done
github_issue: 113
branch: feat/rfc-113-remove-parts (on top of feat/rfc-112-group-tools)
created: 2026-12-01
---

# RFC 0016: No dance parts in v1

## Summary
The Übungsraum's **parts** (*Teile*) — named ranges of consecutive steps — go completely: no part
bands on the timelines, no *Teil beginnt hier* / *Teil endet hier* / *Name des Teils* / *Teil
auflösen*, no part loop in *Üben*, no "Schritte nach Teilen" grouping, no `act_part` table, no part
endpoints. A dance is its steps in order, nothing more. Decided 2026-12-01 (Florian): "I think in
v1 we should remove the parts system. It's just complication." Bringing parts back later is a
fresh build, not a revert.

## Motivation
Parts add a second structure on top of the steps that every step operation has to keep in line
(split keeps both halves in the part, removing a step shrinks its part, undo restores parts, the
step-removal fingerprint hashes them), a menu section in the editor, a timeline row, a heading
level on the Schritte page and a loop mode in *Üben*. Groups build a dance step by step; nobody
has used parts — the production copy of 2026-11-30 holds **no** parts. Every screen gets simpler
without them, and so does every future step feature.

Inventory (2026-12-01): ~27 server domain/persistence files (7 part-only Core types, 4 commands/
details, `ActPartService`, `ActPartShrinking`, configuration, plus parts handling in
`ActStepService`, `ActStepRemovalService`, `ActTimeline(Reader)`, `ActStudioReader`,
`StepsBeforeRemoval`, `ActStepsState`, `ChangedTables`), 3 endpoints with 3 test classes and part
tests in 3 more; ~29 files in `@furria/studio`, 9 in `@furria/ui`, 21 in the club app, 3 in the
screenshot seeds. Nothing outside the studio reads parts (running order, club assistant, website,
act glance, Start tile). The only stored data that embeds parts is the step-removal undo
(`act_step_removal.before` JSON and its `fingerprint`).

## Proposal
- **Model:** a dance has steps (and songs, videos, formations, walks) — no parts. `act_part` and its
  change-notify trigger are dropped; `StepsBeforeRemoval` and `ActStepsState` lose their parts.
- **API:** `POST/PUT/DELETE acts/{id}/parts…` go; `GET acts/{id}/studio` loses `parts`.
- **Studio package:** no `StudioPart`, no part change kinds (`partStart`, `partEnd`,
  `partSettings`, `partRemove`) or save writes, no `partOfStep`/`partRangeOf`, no `loopPart`, no
  part entries in the rehearsal model, no parts row on the shared timeline.
- **Club app:** the step menu keeps *Name*, *Tauschen*, *Zusammenlegen*, *Löschen*; the Schritte
  page is one list of steps ("Schritte"); *Üben*'s *Wiederholen* repeats the step; help sheets lose
  the *Teile* section.
- **UI kit:** `KkTimeline` loses its parts row/bands, `KkRehearsalSteps` its part heading, `KkIcon`
  the `partStart`/`partEnd` glyphs (unless still used elsewhere).
- **Existing data:** the drop needs no manual step. A pending step-removal undo recorded before the
  release for a dance that had parts becomes stale (its fingerprint included them) and is refused
  like any other stale undo; for a dance without parts the fingerprint is unchanged. Old `before`
  JSON with a `Parts` member still deserializes (unknown members are ignored).

## Phases
Each phase leaves the system intact (builds, tests pass, no half-done migration) and fits a
~120k-token session. Phase 1 makes the clients ignore parts while the server still serves them;
phase 2 removes them from the server.

### Phase 1 — The club app and the packages forget parts ✅
Goal: no part anywhere in the web workspace; the client parses the studio read without `parts` and
never calls the part endpoints.
- [x] `@furria/studio`: drop `StudioPart` and `parts` from the studio schema (the server's extra
  field is stripped), part change kinds and their edits in `studio-changes` (incl. shrinking on step
  removal/split), `DocumentPart`, id-map `parts`, save-plan/save-run part writes, `partOfStep`/
  `partRangeOf`, `loopPart` (playback + practice), part entries in the rehearsal model, the timeline
  parts layer/row/facts/copy; tests updated
- [x] `@furria/ui`: `KkTimeline` parts row, bands and lane key; `KkRehearsalSteps` part heading;
  `partStart`/`partEnd` icons if unused
- [x] Club app: part requests/schemas/save port/undo copy, `RehearsalEditPartRows`, `use-step-parts`,
  part naming, step menu rows, edit/practice strips, Schritte page as one list ("Schritte"), copy
  and help sheets (editor *Teile*, landing, Schritte)
- [x] Screenshot seeds stop creating parts (`seed-promo`, its schemas, README)
- [x] Browser check on the dev DB: editor step menu, timelines, Schritte, Üben (phone light/dark)

Done: the id map is a plain map of local to server step ids (no collections, no editor
`serverIdOf`); `LoopKind` is gone —
`Practice.looping` drives *Wiederholen*, and a running loop moves to the step you land on. The
name sheet always saves with *Speichern* and accepts an empty name (only parts needed a name).
The group tone no longer reaches the editor and *Üben* (it only coloured the part bands), and
`score-paint` lost its part shade helpers along with the unused `parts` lane glyph. The dev DB has
no steps, so the browser check ran on a copy of `furria_promo` (22 steps in 6 stored parts): no
part row, one flat Schritte list, step menu without part rows.

### Phase 2 — The server drops parts, docs ✅
Goal: no part in the backend or the database; the glossary and decisions say why.
- [x] Delete the part endpoints, commands, details, Core part types, `ActPartService`,
  `ActPartShrinking`, `ActPartConfiguration`, the `ActParts` DbSet and DI registration
- [x] `ActStepService` (split), `ActStepRemovalService` (shrink, snapshots, restore, fingerprint),
  `StepsBeforeRemoval`, `ActStepsState`, `ActTimeline(Reader)`, `ActStudioReader`, `GetActStudio`,
  `ChangedTables` without parts
- [x] Migration: stop notifying changes of `act_part`, drop the table; Down recreates the empty
  table and its trigger
- [x] Tests: remove the part test classes and part cases, `CroppedDanceAsync` without a default
  part, `EndpointGateTests` route list; targeted studio test classes green
- [x] Docs: CONTEXT.md (*Step* entry: no parts, *Teil* under _Avoid_), ADR-0049 (no parts in v1),
  note in RFC 0013 (phase 13b parts are gone), memory

Done: migration `NoDanceParts`. `ActTimeline` is music and steps only, and the step-removal service
no longer reads the timeline at all; an undo restores its steps in one save. The fingerprint lines
are unchanged for steps, so an undo recorded before the release for a dance without parts still
matches — only a dance that had parts sees its pending undo refused once (prod has none).

## Risks & alternatives
- **A group wanted parts after all:** they come back as a fresh feature with its own design; the
  removed code stays in git history for reference.
- **Stale undo:** a step-removal undo offered right before the release is refused once — acceptable
  for an undo that lives seconds to minutes.
- **Rejected — hide parts in the UI only:** leaves a table, three endpoints and step logic that
  nobody can reach (Florian, 2026-12-01: remove completely).

## Out of scope
- Any replacement grouping of steps (labels, colours, chapters).
- Changes to steps, formations, walks or music beyond dropping their part handling.
