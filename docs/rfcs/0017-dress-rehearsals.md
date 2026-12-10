---
rfc: 0017
title: Dress rehearsals (Generalproben)
status: done
github_issue: 117
branch: feat/rfc-117-dress-rehearsals
created: 2026-12-09
---

# RFC 0017: Dress rehearsals (Generalproben)

## Summary
The club holds two **dress rehearsals** (*Generalproben*) before the session's first event and
wants to plan them exactly like an event — running order, appearances, table plan, later Live-Regie —
but they are no events: no tickets, never on the website, not counted as performances. A dress
rehearsal becomes an `Event` row marked `IsDressRehearsal` (ADR-0050), planned in the events
workbench beside the events, seen by the whole club from creation, with only the *Ablauf* and
*Saal & Tische* steps. Grilled 2026-12-09; rulings in CONTEXT.md **Dress rehearsal**.

## Motivation
Today only an event can carry a running order (`RunningOrderService.IsEventAsync`). Creating a
Generalprobe as an unpublished event fails three ways: members never see an unpublished event
(`PublishedEvents.IsListedEntry` gates calendar, Start, club hub, members' Ablauf), the workbench
demands Eckdaten (incl. publishing) and Karten steps, and the act's *in N Abläufen* count treats it
as a performance. Plain calendar entries carry no running order at all.

## Proposal

### Rulings (2026-12-09)
| Topic | Ruling |
|---|---|
| Hall | members + invited guests, no tickets → table plan optional, no Karten |
| Key facts | title (default „Generalprobe“), date, start time, venue — no doors-open time, teaser, description, picture, price, presale |
| Publishing | never; never on website, sitemap, page heads, news ties |
| Member sight | whole club from creation: calendar, Start, club hub, read-only Ablauf (*Nr. n*); mentionable in Aushänge |
| Workbench | beside events; *Neu* → *Veranstaltung* / *Generalprobe*; same permissions (`events.manage`, `events.running_order`, `events.hall`) |
| Steps | *Ablauf* (opens 28, due 14 days before) + *Saal & Tische* (due 21 days, dropped by *kein Tischplan nötig*) only |
| Acts | left out of Sessionsauftritte *in N Abläufen*; is the act's next evening in the Übungsraum, named *Generalprobe*; running-order rules unchanged |
| Live-Regie | runs fully live on it, as on an event — not a *Probelauf* |
| Answers | none, as on events |
| Notify | *Benachrichtigen* offered on creation (default on): club push + club WhatsApp post; date/time/venue move pushes like an entry move |
| Limits | none on count or date |

### Storage (ADR-0050)
`Event.IsDressRehearsal` (bool, set on creation, immutable); calendar kind stays *event*. A fifth
`CalendarEntryKind` would break installed older builds, which parse the kind against a closed list
on Start (ADR-0031), and every evening feature hangs off the `Events` row. The mark decides what
differs; older builds show a dress rehearsal as a *Veranstaltung* without ticket facts.

### Where the mark matters (inventory 2026-12-09)
- **Public face** — already safe (`PublicFace.IsShownEventAt` needs `PublishedAt`); publishing is refused.
- **Member listing** — `IsListedEntry` becomes *no event, or published, or dress rehearsal*; same for announcement mention targets.
- **Steps** — `EventSteps.ReadinessOf` yields only RunningOrder + Hall.
- **Refusals** — publish, ticket availability, presale places, event picture (+ from gallery), news tie (`NewsService` tie validation also refuses any unpublished event).
- **DTOs** — `isDressRehearsal` on workbench, calendar, entry detail, Start rows, group calendar, running-order list; ticket facts null.
- **Notify** — reuse the calendar-entry notify + move-push path; WhatsApp badge „GENERALPROBE“.
- **Club assistant** — member facts follow listing; management facts skip Eckdaten/Karten; kind label.
- **Club app** — workbench create/edit/list/panes, calendar + Start label/glyph/no ticket line, `acts-runs.ts` count, Übungsraum Auftritt tile, mention cards, help sheets.

## Phases
Each phase leaves the system intact (builds, tests pass) and fits a ~120k-token session.

### Phase 1 — Server: the mark, creation, refusals, listing, steps
Goal: the API plans dress rehearsals end to end except notifying; no client change needed yet (field is additive).
- [x] 1.1 `Event.IsDressRehearsal` + EF configuration + migration; `CONTEXT.md` term table points at it
- [x] 1.2 `PostEvent` takes `isDressRehearsal`; dress-rehearsal validation (title default „Generalprobe“, date, start, venue; public/ticket fields refused)
- [x] 1.3 `PutEvent` keeps public/ticket fields out for a dress rehearsal
- [x] 1.4 Refuse publish, ticket availability, presale places, event picture (upload, from gallery, crop) for a dress rehearsal
- [x] 1.5 News tie validation refuses an unpublished or dress-rehearsal event
- [x] 1.6 `IsListedEntry` lists dress rehearsals unpublished (calendar, group calendar, Sight, Lending, club hub, Start, occupancy); announcement mention targets the same
- [x] 1.7 `EventReadinessFacts` carries the mark; `EventSteps.ReadinessOf` → RunningOrder + Hall only
- [x] 1.8 `isDressRehearsal` on workbench list/detail, calendar entry, Sight, Start rows, group calendar, running-order list DTOs; ticket facts null
- [x] 1.9 Integration tests: create, listed unpublished, refusals, steps, never public (list/detail/sitemap/page head), news tie refused
- [x] 1.10 Reviews, csharpier, build, touched test classes

### Phase 2 — Server: notifying, moves, assistant
Goal: a dress rehearsal is announced and moved like a club calendar entry; the assistant knows it.
- [x] 2.1 `PostEvent` takes `notify` (dress rehearsal only): push to the club audience + club WhatsApp post through the calendar-entry notify path
- [x] 2.2 Date/time/venue change of a dress rehearsal pushes like an entry move; events stay silent
- [x] 2.3 WhatsApp badge „GENERALPROBE“ and kind label in posts
- [x] 2.4 Club assistant: member calendar facts list it; management facts skip Eckdaten/Karten; label „Generalprobe“
- [x] 2.5 Integration tests: notify on create (push + outbox), move push, no push for events
- [x] 2.6 Reviews, csharpier, build, touched test classes

### Phase 3 — Club app: workbench
Goal: planners create, edit, list and plan dress rehearsals in the workbench.
- [x] 3.1 *Neu* offers *Veranstaltung* / *Generalprobe*; dress-rehearsal create form (title, date, start, venue, *Benachrichtigen*)
- [x] 3.2 Edit form reduced for dress rehearsals
- [x] 3.3 Workbench list + detail mark *Generalprobe*; no publish/ticket pane actions; never „offline“ in `event-plan.ts` / board filter counts
- [x] 3.4 Steps pane shows only Ablauf + Saal & Tische; running order + table plan screens unchanged
- [x] 3.5 Workbench help sheet covers Generalprobe
- [x] 3.6 Reviews, lint, typecheck, affected tests, browser check

### Phase 4 — Club app: members' side, acts, wrap-up
Goal: members see dress rehearsals as such everywhere; acts count right; docs and old-build check done.
- [x] 4.1 Kind label + glyph *Generalprobe* (`calendar-copy.ts`, new `KkEntryKindGlyph`) in calendar, Start, club hub, entry sheet; no ticket line
- [x] 4.2 `acts-runs.ts` *in N Abläufen* skips dress rehearsals
- [x] 4.3 Übungsraum landing Auftritt tile names *Generalprobe*
- [x] 4.4 Aushang mention cards label *Generalprobe*
- [x] 4.5 Calendar help sheet covers Generalprobe
- [x] 4.6 Old-build check (ADR-0031): old build against the new API opens Start, calendar, workbench
- [x] 4.7 Reviews, lint, typecheck, affected tests, `pnpm shot` of workbench + calendar

Notes (2026-12-10): the Übungsraum tile needed `isDressRehearsal` on the act's next evening
(`GetMyActs`, additive). The act archive still offers withdrawal from a dress rehearsal's Ablauf;
only the *in N Abläufen* count skips it. Old builds show a dress rehearsal as a *Veranstaltung*
whose ticket line reads the sales status of an event without presale — accepted (ADR-0050).
`pnpm shot` waits for network idle, which the live change feed (`/api/changes`) never reaches;
shots were taken with a one-off Playwright run.

## Risks & alternatives
- **Readers that forget the mark** count or show a dress rehearsal as an event. Mitigation: the inventory above; tests per reader.
- **New calendar kind** — rejected (ADR-0050): breaks installed older builds and doubles every evening owner.
- **Unpublished event, no mark** — rejected: members can't see it; it steps, counts and sells like a real one.
- **Generalprobe tied to one event, inheriting its order** — rejected 2026-12-09: the club runs two standalone rehearsals.
- ADR-0050 may collide with the Live-Regie ADR candidate (other worktree) — renumber whichever lands second.

## Out of scope
- Live-Regie itself — its own grilling/RFC; it must treat a dress rehearsal as a full live evening.
- Attendance answers for evenings (would apply to events and dress rehearsals alike).
- Any limit on number or date of dress rehearsals.
