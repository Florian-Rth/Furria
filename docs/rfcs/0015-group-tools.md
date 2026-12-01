---
rfc: 0015
title: Group kinds carry their groups' tools, and every group kind is an act kind
status: done — all phases complete
github_issue: 112
branch: feat/rfc-112-group-tools (on top of feat/rfc-110-formations-and-walks)
created: 2026-12-01
---

# RFC 0015: Group kinds carry their groups' tools, and every group kind is an act kind

## Summary
A **Gruppenart** gets **Werkzeuge** — app parts switched on or off per kind, the first being the
**Probenraum** (a Büttenrede studio may follow). A group has exactly its kind's tools; the
Probenraum (hub panel, *Neuer Tanz*, *Üben*, the studio, *Probenräume aller Gruppen bearbeiten*)
follows the tool, never the act kind. **Act kinds** stop being five fixed values in code: every
Gruppenart **is** an act kind of the same name (locked, renamed and archived with it), and the
planners add their own for acts without a group. A group's act has its group kind as act kind;
an act without a group is an **Ablaufpunkt** and timeless. *nicht hintereinander* moves from a
rule of one evening onto the act kind and holds in every evening. Nothing has to be set by hand
after the release. Grilled 2026-12-01 (Florian),
[ADR-0048](../adr/0048-group-kinds-carry-tools-and-are-act-kinds.md), CONTEXT.md *Group kind*,
*Group tool*, *Act kind*, *Act*, *Probenraum*.

## Motivation
Florian, 2026-12-01: "It must be configurable per group kind, if a group should have the dance
studio. That I can say groups of kind Dance have it, but kind Büttenrede or Verwaltung not." —
"It must be configurable. Generic. […] To later also support the Büttenreden Studio and so on." —
"There should be no incompatibility between the group kinds and act kinds. […] Every existing
group kind must have an act kind that is called exactly the same and can't be edited. […] The
managing person can later just create more additional act kinds. We have to make this system
simpler." — on *nicht hintereinander*: "is it possible to set those rules in general for the
kinds? That I don't have to set them later for every group?"

Today (audit 2026-12-01):
1. Every group hub but a management group's shows the Probenraum panel; its group admin creates
   dances there (`HubView` → `toHubDancesAccess`, no kind check).
2. `ActKind` is a code enum (Dance, Speech, Music, Show, Point) picked per act; it matches none of
   the club's group kinds, and a Tanz act can sit under a Büttenrede group.
3. The Probenraum hangs on `ActKind.Dance` in some places (`GetGroupDancesAsync`, `ActScope.Covers`,
   `ActService.ShownIn/WithinScope`) and on nothing in others (`ActStudioGate` opens any act).
4. `Point` (or no kind) makes an act timeless (`ActSession.IsTimeless`, DB check
   `session_year IS NULL OR (kind IS NOT NULL AND kind <> 'Point')`).
5. *Art verteilen* (`RunningOrderRuleKind.KindSpread`) is a rule of one evening; two speeches in a
   row raise a built-in hint (`SameKindStep`, `RunningOrderReview.SameKindFindingsOf`).

Prod data (read from the dev DB's prod copy, 2026-12-01): kinds Tanz (8 groups), Büttenrede (1),
Gesang (1), Planung / Verwaltung (1, the management group); no group without a kind; one act
(Tanz group, kind Dance, session 2026); no running-order rules, no appearances.

## Rulings (2026-12-01)
- **Werkzeuge** (`GroupTool`): a fixed, generic set the app brings, each switched on/off per
  Gruppenart. First and only tool now: **Probenraum**. A group has exactly its kind's tools; a
  group without a kind has none.
- The Probenraum follows the tool, **not** the act kind (reverses the 2026-10-29 ruling).
- Switching a tool off (or moving a group to a kind without it) **hides, keeps** all material.
- **Every Gruppenart is an act kind** of the same name: renamed and archived with it, not editable
  as an act kind. Planners add **own act kinds** (for acts without a group).
- A group's act **has its group kind**; nobody picks it. A move to another kind reaches acts of the
  **running and coming sessions**; ended acts keep theirs.
- An act **without a group is an Ablaufpunkt**: it may pick any act kind, and it is timeless.
  *Ablaufpunkt* is no longer a kind.
- *nicht hintereinander* (*Muss* / *Möglichst*) is a setting **on the act kind**, holds in every
  evening, and one evening may **pause** it like an act wish. The evening rule *Art verteilen* and
  the built-in speech hint go. Placement wishes stay on the act.
- **Prod is never changed by Claude** — no writes, no settings, no deploys. The migrations reach prod
  only through Florian's release, and they need no manual follow-up. Checks run on the dev DB.

Decided in the session (Florian may veto):
- Gruppenart editor: a *Werkzeuge* section with one switch row per tool (*Probenraum*), off on
  create; the kind page shows a *Werkzeuge* row (*Probenraum* / *Keine*). Edited by whoever manages
  group kinds (`groups.manage`).
- Act kinds live in *Sessionsauftritte › Arten*, managed by the running-order planners. A kind from
  a Gruppenart shows its name locked (*aus Gruppenart*) and only *nicht hintereinander* editable.
- `acts.edit_dances` covers every group whose kind has the Probenraum; label *Probenräume aller
  Gruppen bearbeiten* (key unchanged).
- Act kind names are unique across both sources (case-insensitive, among running kinds); a
  Gruppenart can't be created or renamed onto an own act kind's name.
- The fixed kind icons go: a group act shows its group's tone mark, an Ablaufpunkt the point glyph;
  the kind is said in words.
- Migrations: Probenraum on for every Gruppenart whose groups have a dance act (prod: Tanz). Each
  Gruppenart gets its act kind; group acts take their group's; group-less acts of a former kind
  Tanz/Rede/Musik/Show get an own act kind of that name (reusing a same-named one); *Ablaufpunkt*
  and kind-less acts keep no kind; group acts that were timeless get the relevant session.
  Existing *Art verteilen* rules become *nicht hintereinander* on the matching act kind (strongest
  wins). Prod: nothing to convert beyond the one act → *Tanz*.

## Proposal

### Model
- `GroupTool` enum in Core (`RehearsalRoom = 1`), stored per kind as
  `group_kind_tool (group_kind_id, tool)`, PK both, cascade with the kind. One query helper
  (`GroupTools`) answers "has group *g* tool *t*" for every gate.
- `ActKind` becomes an entity: `act_kind (id, name, group_kind_id null unique, spread_strength null,
  archived_on, created_at, updated_at)`. A row with `group_kind_id` mirrors its group kind: created,
  renamed, archived and restored in the same unit of work as the group kind (`GroupKindService`);
  its name is never written through the act kind API. `spread_strength` (`Must`/`Prefer`) is
  *nicht hintereinander*.
- `Act.ActKindId` (FK, nullable) replaces `Act.Kind`. For group acts it is written only from the
  group kind: on create, on a move between groups, and when the group's kind changes (acts of the
  running and coming sessions). DB check: `session_year IS NULL` ⇔ `group_id IS NULL`.
- `running_order_paused_kind (calendar_entry_id, act_kind_id)` — an evening's pauses, beside
  `running_order_suspended_wish`. `RunningOrderRuleKind.KindSpread` and
  `RunningOrderRule.ActKindId` are removed.
- Planning engine: `ReviewLine.ActKindId`; the cost step and review findings for adjacent acts of
  one kind read the spread kinds (`RunningOrderReviewInput.SpreadKinds`: act kind + strength, minus
  the evening's pauses); *Muss* weighs like a broken must-rule, *Möglichst* like a preference. A
  finding about a kept-apart kind carries its `actKindId`; a *Muss* kind is a planner hold
  (`mustSpread`, relaxed like a must-wish), which the club app offers as "pause for this evening".

### API
- `GET manage/groups` (its kinds — the Gruppenart page and editor read them) and
  `POST/PUT manage/groups/kinds` carry `tools: ['rehearsalRoom']`. `GET group-kinds` (the kind
  pickers) stays without tools until a caller needs them.
- `GET act-kinds` → `{ actKindId, name, groupKindId|null, spread: 'must'|'prefer'|null, archivedOn }`
  (`spread` from phase 5), from group kinds first, then own, each by name;
  `POST act-kinds` (name, spread), `PUT act-kinds/{id}` (name only for own kinds, spread for all),
  archive/restore for own kinds — running-order planners only. Archiving an own kind used by a
  running/coming act is refused.
- `POST/PUT acts`: `actKindId` is read only for acts without a group; a group act takes its group
  kind's; `sessionYear` only with a group.
- Running order: the evening's pauses ride the running-order state like suspended wishes —
  `pausedActKindIds` in `PUT events/{id}/running-order` and the suggestion draft (unknown kinds
  refused, *Diese Art gibt es nicht.*); the read model lists `spreadKinds`
  (`{ actKindId, name, spread, paused }`, every kind with a spread); findings name the act kind;
  rule drafts lose `actKindId`, `kindSpread` is no longer a rule kind.
- Probenraum gate: every studio endpoint and `groups/{id}/dances` answer 404 "Diesen Probenraum gibt
  es nicht." when the act's group lacks the tool; `GET acts/mine` (Üben) leaves those acts out;
  `ActScope.EveryGroupsDances` covers acts whose group has the tool. Group hub, catalogue acts and
  the studio read model carry `hasRehearsalRoom`.
- Change feed: a group kind's tools or name mark the kind, its act kind, its groups and their acts;
  an act kind's change marks act kinds and running orders.

### Club app
- **Gruppenart** create/edit: *Werkzeuge* switch rows; kind page *Werkzeuge* row. Help updated.
- **Group hub**: Probenraum panel only with `hasRehearsalRoom`; act pane/page Probenraum links
  likewise. **Rollen**: *Probenräume aller Gruppen bearbeiten*.
- **Sessionsauftritte › Arten**: list of act kinds (from Gruppenarten, locked name, then own),
  create/edit/archive own kinds, *nicht hintereinander* chips (*Aus* · *Möglichst* · *Muss*) on
  every kind.
- **Act editor**: with a group the kind is shown, not chosen, and the session is chosen; without a
  group (*Ablaufpunkt*) a kind is chosen from all running act kinds (optional), no session.
- **Catalogue + running-order planner**: kinds from the list (counts, filter, line facts), group
  tone marks instead of kind icons; the evening shows which kinds are kept apart and lets a planner
  pause one for that evening; *Art verteilen* leaves the evening's rule form.

## Phases
Each phase leaves the system intact (builds, tests pass, no half-done migration) and fits a
~120k-token session. Phases 4a–5 change API shapes the club app adopts in phases 6–7; the branch is
not released between them.

### Phase 1 — Werkzeuge on group kinds (backend) ✅
Goal: group kinds store and serve their tools.
- [x] `GroupTool` enum, `group_kind_tool` table + EF configuration (the `GroupTools` query helper
  moved to phase 2, with its first gate)
- [x] Migration: Probenraum on for every kind whose groups have a dance act
- [x] `GET manage/groups` kinds, `POST/PUT manage/groups/kinds` carry `tools`; validator (known,
  distinct)
- [x] Change feed: a kind's tools mark the kind, its groups and their acts
- [x] Test builders/seeds: kinds with tools (`GroupSeedBuilder`, expectations)
- [x] Integration tests: kind endpoints, migration rule

### Phase 2 — The Probenraum follows the Werkzeug (backend) ✅
Goal: the server gates every Probenraum surface on the tool.
- [x] `GroupTools` query helper ("has group *g* tool *t*") for every gate
- [x] `ActStudioGate`: studio reads/writes and practice position 404 without the tool (an act without
  a group has no Probenraum; the 404 carries no body, like every 404)
- [x] `groups/{id}/dances`, `acts/mine`, `ActScope`/`ShownIn`/`WithinScope` follow the tool, not `ActKind.Dance`
  (a Probenraum group's dances are all its acts with a session, whatever their kind)
- [x] `hasRehearsalRoom` on group hub, catalogue acts, studio read model
- [x] Studio fixtures seed a Probenraum kind; tests: tool off hides and keeps, on brings back, group moved

### Phase 3 — Werkzeuge in the club app ✅
Goal: Florian switches the Probenraum per Gruppenart; no entry point without it.
- [x] Schemas + requests for `tools`; `GroupKindEditor` *Werkzeuge* switch rows (off on create);
  `GroupKindPage` row (*Probenraum* / *Keine*); the screenshot seed gives its kinds their tools
- [x] Group hub panel (`toHubDancesAccess`) on `hasRehearsalRoom`; the `groupDances` read also
  refreshes on `group` (a group moved to another kind), a kind's save marks kind, groups and acts.
  The catalogue pane has no Probenraum link; the act pages 404 to *nicht gefunden* without the
  tool and *Üben* is filtered by the server — no further entry point to gate
- [x] Rollen copy *Probenräume aller Gruppen bearbeiten* (also CONTEXT.md); help sheets (Gruppenart
  page + editor *Werkzeuge*; the group hub's Probenraum hint follows the panel; Sessionsauftritte
  *Neuer Sessionsauftritt* line)
- [x] Browser check on the dev DB (prod copy, never prod; migrated: Probenraum on Tanz only):
  Büttenrede hub without Probenraum, switch on → hub shows the empty Probenraum with *Neu anlegen*,
  switch off → gone; Tanz hub keeps it; phone light/dark

### Phase 4a — Act kinds become the club's list (backend) ✅
Goal: act kinds are records mirrored from group kinds plus own ones; acts take them by rule.
(Phase 4 split 2026-12-01: the enum removal alone touches ~60 files.)
- [x] `ActKind` entity + `act_kind` table; `Act.ActKindId` and `RunningOrderRule.ActKindId` replace
  the enum; DB check session ⇔ group; running act kind names unique (`ix_act_kind_name_active`)
- [x] Migration per the rulings (mirror kinds, map acts, timeless group acts get the relevant
  session, group-less acts lose theirs — those of an ended session are archived first —, rules'
  `ActKind` → `ActKindId`, `Point` rules dropped); Down restores the enum kinds
- [x] `GroupKindService` keeps the mirror (create/rename/archive/restore, unique names across both)
- [x] `GET act-kinds` (planners); change feed `actKind` (an act kind marks act kinds, acts and
  running orders)
- [x] `ActService`: kind from the group on create/move, group kind change carries the running/coming
  acts along (`ActKindService.CarryAlongAsync`), Ablaufpunkt rules (kind chosen, unknown/archived
  refused unless kept, no session)
- [x] Running-order engine + DTOs on `ActKindId` (acts carry an `actKind` object); built-in speech
  hint removed (`SameKindStep`, `SameKindAdjacent`); unknown act kinds in rules refused
- [x] Club assistant names act kinds from the record
- [x] Seeds mirror kinds and own act kinds (`AddActKind`); tests: mirror, carry-along, Ablaufpunkt,
  migration (legacy rows + rule round trip), refusals; media suites seed a Probenraum kind

### Phase 4b — Own act kinds (backend) ✅
Goal: planners add, rename and archive their own act kinds.
- [x] `POST act-kinds`, `PUT act-kinds/{id}` (name only for own kinds), archive/restore for own
  kinds — running-order planners only; a mirrored kind's name is refused (an unchanged name passes,
  so phase 5's spread rides the same PUT), its archive/restore follow the Gruppenart
- [x] Refusals: unique names across both sources (*Eine Gruppenart heißt schon so.* / *Diese Art
  gibt es schon.*), archiving an own kind used by a running act, editing an archived kind;
  an archived Ablaufpunkt can't come back on an archived own kind (*Stelle sie zuerst wieder her.*)
- [x] Tests per endpoint

### Phase 5 — *nicht hintereinander* on the act kind (backend) ✅
Goal: kind spreading is set once on the kind and paused per evening.
- [x] `spread_strength` via `POST act-kinds` / `PUT act-kinds/{id}` (mirrored kinds too), on
  `GET act-kinds`; migration converts `KindSpread` rules (strongest wins) and pauses the kind on
  every evening that had no such rule (so no evening changes), then drops the rule kind and
  `running_order_rule.act_kind_id` (Down recreates exactly the rules per evening from the pauses)
- [x] `running_order_paused_kind`; pauses ride the running-order state (`pausedActKindIds` in the
  PUT and the suggestion draft, like suspended wishes — no own endpoints, so the planner's draft,
  undo and suggestions see them); read model `spreadKinds` with `paused`; only kept-apart kinds
  can be paused (others are left out on save), clearing a kind's spread forgets its pauses
- [x] Planning cost step + review findings from act-kind spread minus pauses; *Muss*/*Möglichst*
  weights; findings carry `actKindId`; *Muss* kinds are holds (`mustSpread`)
- [x] Tests: planner and review (pure, Core) + endpoints + migration (rules → kinds, round trip)

### Phase 6 — Arten and acts in Sessionsauftritte (club app) ✅
Goal: planners manage act kinds and file acts by the new rules.
(The planner had to take the new wire shapes in this phase to keep working, so its kind marks,
line facts and the end of *Art verteilen* moved here from phase 7.)
- [x] Schemas for act kinds and acts (`actKind` object), requests, change-feed key `actKind` (a
  Gruppenart save marks act kinds too); the planner takes the wire shapes: `kindSpread`, rule
  `actKind`, `sameKindAdjacent` and the `sameKind` cost step gone, findings carry `actKindId`, the
  draft carries `spreadKinds` and round-trips `pausedActKindIds`, the `mustSpread` hold is read;
  the planner's own review mirrors the server (kept-apart kinds minus pauses, findings named
  by kind, no speech hint); *Art verteilen* and its *Für den ganzen Abend* section are gone
- [x] *Arten* list + editor at `/events/acts/kinds` (from Gruppenarten with a locked name, own
  kinds with archive and *Zurückholen*, *nicht hintereinander* chips *Aus* · *Möglichst* · *Muss*
  on every kind); the catalogue links there with a count line
- [x] Act editor: kind shown for group acts (in the pane's context line), chosen for
  Ablaufpunkte from the running kinds (a kept archived kind stays choosable); session only with a
  group
- [x] Catalogue: filter chips per act kind (the club's running kinds plus kinds the shown acts
  carry, counts quiet at zero), Ablaufpunkte say their kind; group marks (picture, club icon, tone)
  instead of kind icons, the point glyph for Ablaufpunkte — also in the planner's line marks and
  facts
- [x] Help sheets (Sessionsauftritte, Arten list and editor)

### Phase 7 — Running order planner + wrap-up (club app) ✅
Goal: the evening shows kept-apart kinds and pauses spreading.
- [x] Evening: kept-apart kinds shown (`spreadKinds`) in *Für den ganzen Abend* above *Pro
  Auftritt*, each with its state (erfüllt / verfehlt / heute aus) and *Heute aus* / *Heute an*
  like an act wish (the draft's `pausedActKindIds`, counted in *Wünsche N* while on); the
  `mustSpread` hold of a running *Muss* kind relaxes to that pause (*Heute aus*)
- [x] Help sheets (running order: *Für den ganzen Abend* and where kinds are kept apart; the gold
  hint no longer names two speeches)
- [x] Shots (phone 420×740 DPR 3 / desktop × light/dark) on the dev DB (prod copy, migrated to
  phase 5; test acts 2–8 on *1. Prunksitzung*, Tanz *Muss*, Büttenrede *Möglichst*): Gruppenart
  editor, Büttenrede hub (no Probenraum), Arten list + Tanz editor, group act and Ablaufpunkt
  editor, planner order/wishes/pause/resume, proposal with the *Tanz* hold relaxed to a pause
- [x] Docs: CONTEXT.md and ADR-0048 already match; RFC 0013 notes the Probenraum follows the
  Werkzeug; `plan/club-app/running-order.md` marks `KindSpread` / `SameKindAdjacent` retired;
  memory

## Risks & alternatives
- **Size of the act-kind switch**: `ActKind` is referenced in ~35 server files and ~50 club-app
  files; phase 4 is mostly retyping but large — split it into model+migration and engine+API if it
  grows past the cap.
- **Test seeds**: studio suites seed groups without a tool; phase 2 must give their fixtures a
  Probenraum kind. Running-order suites seed enum kinds; phase 4 must seed act kinds.
- **Legacy data** (group acts without a session, group-less acts with a kind): handled by the phase 4
  migration; prod has one act, so this is theoretical.
- **Guest acts** are Ablaufpunkte and timeless; a one-season guest act is archived after the season.
- Rejected: Probenraum = act kind Tanz; fixed act kinds mapped from group kinds; per-act kind beside
  the group; *Art verteilen* per evening; refusing or deleting on switch-off (ADR-0048).

## Out of scope
- The Büttenrede studio or any second tool.
- Placement wishes (first/second half, early/late) on act kinds — they stay on acts.
- Folding *Verwaltungsgruppe* (`IsManagementGroup`) into the group kind.
- Making a group kind required.
