---
rfc: 0019
title: A group's act is made on first use
status: done
github_issue: 121
branch: feat/rfc-121-group-act-on-first-use
created: 2026-12-11
---

# RFC 0019: A group's act is made on first use

## Summary
Nine in ten groups put one act on stage a session, yet today both sides must handle the act as a
resource first: the planner creates every *Sessionsauftritt* before an evening can be planned, and
the group names a dance before its Übungsraum opens. From now on a group's act is **made on first
use** — when a planner saves a running order with the group in it, or when the group starts its
empty Übungsraum. It is named after the group and starts fresh. The planners place **groups**; the
group meets **its Übungsraum**. Acts surface only for the rare group with two. Grilled 2026-12-11
(Florian) — rulings in CONTEXT.md **Act**.

## Motivation
- Planning an evening starts with a chore: open *Sessionsauftritte*, create one act per group, come
  back, place them. Forgetting one means the group simply is not in the picker.
- A group admin starting the Übungsraum must invent a name and answer *Wer tanzt mit?* for a dance
  that, in most groups, is just "our dance this session".
- The model is right — the act carries choreography, lineage, a frozen cast and lets the rare group
  have two pieces. The burden is the UI asking for it up front. So the model stays and the UI stops
  asking.

## Proposal

### Rulings (CONTEXT.md **Act**)
1. A group's act is made on first use — saving a running order that places the group, or starting
   the group's empty Übungsraum. Looking creates nothing.
2. It is named after the group, starts **fresh** (no *follows on*), has no wishes and no spot order.
3. While a group has one act a session, the planners place the group and the group meets its
   Übungsraum. A second act is made on purpose (*Weiteren Tanz anlegen*, *Neuer Sessionsauftritt*);
   only then does the planner pick between the group's acts.
4. The group's acts live in one quiet list behind the hub's *Mehr* (*Tänze*): rename, archive and
   *Weiteren Tanz anlegen* happen there and in *Sessionsauftritte*, no longer in the Übungsraum.
   An act still named after its group follows a rename of the group.
5. A management group is never placed and never gets an act. *Sessionsauftritte* stays for the
   rare cases and is never a step before planning.

### Server
- **Running-order lines may name a group.** `RunningOrderLineDataDto` gains `GroupId?`; a line
  carries exactly one of `ActId` / `GroupId`. On save, `RunningOrderService` resolves each group line
  to the group's act of the evening's session: the one non-archived act if it has exactly one, a new
  act named after the group if it has none, a refusal (*pick an act*) if it has several. Unknown,
  archived and management groups are refused. Creation and placing are one transaction; the group
  row is locked so two planners saving at once make one act. Old builds keep sending `ActId` only.
- **Auto-plan with group lines:** the suggestion endpoint takes the same group lines and answers with
  `group:{id}` line keys and takes `seedLineKeys` in the same form. A group with its one act is
  planned as that act (wishes, cast); a group without one as its members with no wishes. Nothing is
  created.
- **Locks:** a save locks the evening, then the placed groups (`FOR NO KEY UPDATE`, READ COMMITTED);
  a group rename takes the same group lock, so an act made meanwhile follows the rename too.
- **Management-group gap closed:** the save path also refuses a *new* act line of a management group
  (today only the picker and creation keep them out).
- **Picker feed:** `GET /acts?session=` gains `Groups` for planners — every non-archived,
  non-management group of the club (id, name, tone), so the picker can show groups without an act.
  Additive, ignored by old builds.
- **Group rename** carries over to the group's acts of the running and coming sessions whose name
  still equals the old group name.

### Club app — planner
- The running-order picker lists **groups** (plus *Ablaufpunkte*): a group with no act or one act is
  one row with the group's name (the act's name shown beside it only when it differs); a group with
  several acts unfolds to its acts. Placing a group without an act puts a group line in the plan;
  the act appears after the save.
- The planner's own state (`planner-catalogue.ts`, plan lines) learns the group line; checks and
  the auto-plan treat a group line like an act line of that group with no wishes.
- *Sessionsauftritte* shows groups without an act of the session quietly in their section
  (*noch kein Sessionsauftritt*) — the slot stays, nothing to do. Planner links move to its foot.

### Club app — group hub
- The Übungsraum panel shows **one room** while the group has one current dance — no dance name,
  no list. Its empty state's start action creates the act (group name, no sheets) and opens the
  editor; *Neu anlegen*'s name and *Wer tanzt mit?* sheets go.
- *Mehr → Tänze*: one quiet sheet with the group's acts (current and earlier sessions) — rename,
  archive, *Weiteren Tanz anlegen* (name sheet kept for the second dance). With two or more current
  dances the panel lists them as today.
- The Übungsraum's *Einstellungen* and editor drop their rename.
- Help sheets (hub, planner) follow.

## Phases
Each phase leaves the system intact; old builds keep working (ADR-0031).

### Phase 1 — Server: groups in the running order
Goal: the API accepts group lines and makes the act; the picker feed knows the groups.
- [x] `RunningOrderLineDataDto.GroupId?` with "exactly one of act/group" validation
- [x] `RunningOrderService.SaveAsync` resolves group lines: reuse the one act, create one named after the group (fresh, relevant session of the evening), refuse several / unknown / archived / management groups
- [x] Group row lock so concurrent saves create one act
- [x] Save refuses a newly placed act of a management group
- [x] `GET /acts` returns `Groups` for planners
- [x] Group rename carries over to running/coming acts still named after the group
- [x] Suggestion (auto-plan) takes group lines as `group:{id}` keys (and `seedLineKeys`): the group's one act if it has one, else its members with no wishes — nothing is created
- [x] Tests: `PutRunningOrderTests`, `GetActsTests`, group rename tests, `PostRunningOrderSuggestionTests`

### Phase 2 — Club app: planner places groups
Goal: planners plan an evening without creating acts first.
- [x] Request/schema: group lines, `groups` in the acts feed
- [x] Picker rows per group (one act / none → one row; several → unfold), *Ablaufpunkte* unchanged
- [x] Plan state, checks and auto-plan handle group lines (suggestion keys `group:{id}`, seed via `seedLineKeys`)
- [x] *Sessionsauftritte*: groups without an act shown quietly; links to the foot
- [x] Planner and *Sessionsauftritte* help follow
- [x] Browser check on dev data (an evening planned from groups only)

### Phase 3 — Club app: the group's one Übungsraum
Goal: groups never see "act" unless they have two.
- [x] Empty Übungsraum start creates the act with the group's name and opens the editor; name + spots sheets dropped from the first dance
- [x] Single current dance → one room without dance name
- [x] *Mehr → Tänze* sheet: acts list, rename, archive, *Weiteren Tanz anlegen*
- [x] Rename removed from Übungsraum *Einstellungen* and editor (the editor had none); archive leaves *Einstellungen* too, per ruling 4
- [x] Hub help follows; browser check (empty group, one dance, two dances)

## Risks & alternatives
- **Eager acts at session start** — rejected: kitchen/tech-like groups would collect empty acts and
  planners would face noise.
- **Folding acts into groups** — rejected: breaks the second piece, lineage and frozen casts.
- **Creating the act when a group is dragged into the plan (before save)** — rejected: discarded
  plans would leave stray acts.
- **A unique "one act per group and session" index** — rejected: two acts stay allowed; the lock on
  the group row keeps concurrent saves from doubling the implicit one.
- Stale names after a group rename are covered by the carry-over; an act renamed on purpose keeps
  its name.

## Out of scope
- Continuing last session's dance (*follows on*) from the hub.
- Any change to *Ablaufpunkte*.
