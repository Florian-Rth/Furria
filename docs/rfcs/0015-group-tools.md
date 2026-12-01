---
rfc: 0015
title: Group kinds decide their groups' tools and act kind
status: draft — phase 1 next
github_issue: 112
branch: feat/rfc-112-group-tools (on top of feat/rfc-110-formations-and-walks)
created: 2026-12-01
---

# RFC 0015: Group kinds decide their groups' tools and act kind

## Summary
A **Gruppenart** gets two settings beside its name: the **act kind its groups perform** (Tanz,
Rede, Musik, Show, or *Tritt nicht auf*) and its **Werkzeuge** — app parts switched on or off per
kind, the first being the **Probenraum**. A group has exactly its kind's tools; a group's act takes
its kind from the group kind and has no kind of its own. The Probenraum (hub panel, *Neuer Tanz*,
*Üben*, the studio itself, *Probenräume aller Gruppen bearbeiten*) follows the tool, never the act
kind. Switching a tool off hides what a group made with it and deletes nothing. Grilled
2026-12-01 (Florian), [ADR-0048](../adr/0048-a-group-s-tools-and-act-kind-come-from-its-group-kind.md),
CONTEXT.md *Group kind*, *Group tool*, *Act*, *Probenraum*.

## Motivation
Florian, 2026-12-01: "It must be configurable per group kind, if a group should have the dance
studio. That I can say groups of kind Dance have it, but kind Büttenrede or Verwaltung not." And:
"It must be configurable. Generic. […] for every group kind there must be options that I can
enable / disable. To later also support the Büttenreden Studio and so on." And: "a group can only
have acts of its own kind. There should be no separate kind. The act kinds are later just for
planning the event."

Today (audit 2026-12-01):
1. Every group hub but a management group's shows the Probenraum panel; its group admin creates
   dances there (`HubView` → `toHubDancesAccess`, no kind check). Prod: the Büttenrede, Gesang and
   Planung / Verwaltung groups all show an empty Probenraum.
2. `Act.Kind` is picked per act; a planner can file a Tanz act under a Büttenrede group.
3. The Probenraum is tied to `ActKind.Dance` in a few places (`GetGroupDancesAsync`,
   `ActScope.Covers`, `ActService.ShownIn/WithinScope`) and to nothing in others (`ActStudioGate`
   opens the studio of any act).

Prod data (read from the dev DB's prod copy, 2026-12-01): kinds Tanz (8 groups, 1 dance act), Büttenrede (1), Gesang (1),
Planung / Verwaltung (1, the management group); no group without a kind; one act in total.

## Rulings (2026-12-01)
- Each group kind names its groups' **act kind**: Tanz, Rede, Musik, Show, or *Tritt nicht auf*. A
  group's acts always have it; planners never pick it. Only an act without a group picks a kind.
- **Werkzeuge** (`GroupTool`): a fixed, generic set the app brings; each switched on/off per kind.
  The first and only tool now: **Probenraum**. A group has exactly its kind's tools.
- The Probenraum follows the tool, **not** the act kind (reverses the 2026-10-29 ruling).
- Switching a tool off (or moving a group to a kind without it) **hides, keeps** all material.
- A changed act kind reaches acts of the **running and coming sessions**; ended acts keep theirs.
- A group with acts of the running/coming session can't become one that does not perform (kind
  set to *Tritt nicht auf*, move to such a kind, kind removed) — **refused** until they are archived.
- A group without a kind does not perform and has no tools.

Decided in the session (not asked, Florian may veto):
- Editor: *Auftritte* chips Tanz · Rede · Musik · Show · Tritt nicht auf (required on create, no
  preselection), *Werkzeuge* with a *Probenraum* switch (off on create). Kind page shows both rows.
- `acts.edit_dances` covers every group whose kind has the Probenraum; label *Probenräume aller
  Gruppen bearbeiten* (key unchanged).
- Who edits a kind's settings: whoever manages group kinds today (`groups.manage`).
- Migration: each kind takes the most frequent act kind among its groups' acts (running/coming
  first, then any), else *Tritt nicht auf*; Probenraum on for kinds that perform Tanz. Prod result:
  Tanz → Tanz + Probenraum; Büttenrede, Gesang, Planung / Verwaltung → *Tritt nicht auf*.
- **Prod is never changed by Claude** — no writes, no settings, no deploys. The migration reaches
  prod only through Florian's release; Florian sets Büttenrede → Rede, Gesang → Musik there himself.
  All checks run on the dev DB (prod copy).

## Proposal

### Model
- `GroupKind.PerformedActKind : ActKind?` — `null` = does not perform; `Point` is never a group
  kind's act kind (validator).
- `GroupTool` enum in Core (`RehearsalRoom = 1`), stored per kind as rows of
  `group_kind_tool (group_kind_id, tool)`, PK both, cascade with the kind. A pure
  `GroupKind.Has(GroupTool)` / query helper `GroupTools.Of(groupId)` is the one place every gate asks.
- `Act.Kind` stays stored (running order reads it; ended acts freeze it). For group acts it is only
  ever written from the group kind: on create, on a move between groups, on a kind's act-kind
  change and on a group's kind change — the last two only for acts of the running and coming
  sessions (`SessionYear >= relevant year`, timeless acts included).

### API
- `GET group-kinds` → each kind adds `performedActKind: 'dance'|'speech'|'music'|'show'|null`,
  `tools: ['rehearsalRoom']`. `POST/PUT manage/groups/kinds` take both (required).
- Refusal (409) when a kind becomes *Tritt nicht auf* while one of its groups has non-archived acts
  of the running/coming sessions: "Gruppen dieser Art haben noch Sessionsauftritte: … Archiviere
  sie zuerst." Same for `PUT groups/{id}/info` moving a group to such a kind or to no kind.
- `POST/PUT acts`: `kind` is read only for acts without a group; a group act takes its group
  kind's act kind; a group whose kind does not perform (or without a kind) is refused like a
  management group ("Gruppen dieser Art treten nicht auf.").
- Group hub (`GET groups/{id}`) and acts (catalogue, studio read model, my acts) carry
  `hasRehearsalRoom`; the client shows Probenraum entry points from it.
- Probenraum gate: every studio endpoint (`acts/{id}/studio`, steps, songs, videos, parts,
  choreography, co-editors, practice position) answers 404 "Diesen Probenraum gibt es nicht." when
  the act's group lacks the tool; `groups/{id}/dances` → 404 the same way; `GET acts/mine` (Üben)
  leaves those acts out; `ActScope.EveryGroupsDances` covers acts whose group has the tool.
- Change feed: a kind's settings change marks the kind, its groups and their acts as changed.

### Club app
- **Gruppenart** create/edit (`GroupKindEditor`): sections *Auftritte* (KkChoiceChips) and
  *Werkzeuge* (one switch row per tool, *Probenraum*). Kind page (`GroupKindPage`): field rows
  *Auftritte* and *Werkzeuge* (*Probenraum* or *Keine*). Help sheets updated.
- **Group hub**: the Probenraum panel only when `hasRehearsalRoom`.
- **Sessionsauftritte** editor: a group act shows its kind read-only (from the group); kind chips
  only without a group; groups that do not perform are not offered. Probenraum links on the act
  pane and act page only when `hasRehearsalRoom`.
- **Rollen**: permission copy *Probenräume aller Gruppen bearbeiten*.

## Phases
Each phase leaves the system intact (builds, tests pass, no half-done migration) and fits a
~120k-token session.

### Phase 1 — Group kinds carry act kind and tools (backend)
Goal: kinds store and serve their act kind and tools; the rules on change hold; nothing reads them
yet beyond the kind endpoints.
- [ ] `GroupTool` enum, `GroupKind.PerformedActKind`, `group_kind_tool` table + EF configuration
- [ ] Migration with the data rule (most frequent act kind else none; Probenraum on for Tanz kinds)
- [ ] `GET group-kinds`, `POST/PUT manage/groups/kinds` carry `performedActKind` + `tools`; validators (no `point`, known tools, no duplicates)
- [ ] Kind act-kind change: running/coming acts of its groups take it; refusal when it becomes *Tritt nicht auf* with running/coming acts
- [ ] Group kind change / kind removed (`PUT groups/{id}/info`, `POST groups`): same sync and refusal
- [ ] Change feed: kind settings change marks kind, groups, acts
- [ ] Test builders/seeds: kinds with act kind + tools (`GroupSeedBuilder`, `TestGroups`, expectations)
- [ ] Integration tests for the kind endpoints, sync, refusals, migration rule

### Phase 2 — Acts and the Probenraum follow the group kind (backend)
Goal: the server enforces derived act kinds and gates every Probenraum surface on the tool.
- [ ] `POST/PUT acts`: group act kind from the group kind, `kind` only without a group; non-performing group refused
- [ ] One tool query (`GroupTools`) used by every gate
- [ ] `ActStudioGate`: studio reads/writes 404 without the tool; practice position likewise
- [ ] `groups/{id}/dances`, `acts/mine` (Üben), `ActScope`/`ShownIn`/`WithinScope` follow the tool instead of `ActKind.Dance`
- [ ] `hasRehearsalRoom` on group hub, catalogue acts, studio read model
- [ ] Seeded studio tests get a kind with the Probenraum; new tests: tool off hides and keeps, tool on brings back, Büttenrede group refused
- [ ] Club assistant / other `ActKind.Dance` readers checked

### Phase 3 — Gruppenart screens (club app)
Goal: Florian configures act kind and Werkzeuge per kind.
- [ ] Schemas + requests for `performedActKind` / `tools`
- [ ] `GroupKindEditor`: *Auftritte* chips (required on create), *Werkzeuge* switch rows
- [ ] `GroupKindPage`: *Auftritte* + *Werkzeuge* rows; refusal messages shown in place
- [ ] Help sheets (`GroupKindHelp`, `GroupKindEditorHelp`)
- [ ] Browser check on the dev DB (prod copy, never prod): set Büttenrede → Rede, Gesang → Musik

### Phase 4 — The app follows the tools (club app) + docs
Goal: no Probenraum entry point for a group without the tool; acts show their derived kind.
- [ ] Group hub: Probenraum panel only with `hasRehearsalRoom` (`toHubDancesAccess`)
- [ ] Sessionsauftritte editor: kind read-only for group acts, chips only without a group, non-performing groups not offered; client stops sending `kind` for group acts
- [ ] Act pane / act page: Probenraum links only with `hasRehearsalRoom`
- [ ] Rollen copy *Probenräume aller Gruppen bearbeiten*; group hub + Sessionsauftritte help
- [ ] Shots (phone/desktop × light/dark) of a Tanz hub, a Büttenrede hub, the kind editor
- [ ] Docs: CONTEXT.md/ADR check, RFC 0013 note, memory

## Risks & alternatives
- **Test seeds**: every studio test seeds groups today without a tool; phase 1 gives seeded kinds
  explicit settings and phase 2 must give studio fixtures a Probenraum kind, or the studio suites
  fail wholesale.
- **Legacy acts** of a group without a kind or with a mixed kind: the migration aligns running and
  coming acts to the kind it picks; ended acts stay. Prod has one act, so this is theoretical.
- **Generic tools with one tool** look like over-building; ruled explicitly (Büttenrede studio next).
- Rejected: Probenraum = act kind Tanz; per-act kind beside the tools; refusing or deleting on
  switch-off (ADR-0048).

## Out of scope
- The Büttenrede studio or any second tool.
- Running-order rules on group kinds instead of act kinds.
- Folding *Verwaltungsgruppe* (`IsManagementGroup`) into the group kind.
- Making a group kind required.
