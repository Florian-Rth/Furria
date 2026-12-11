# Dress rehearsal (Generalprobe)

Grilled 2026-12-09. Rulings: CONTEXT.md **Dress rehearsal**; storage: ADR-0050
(`Event.IsDressRehearsal`, kind stays *event*).

## Rulings in one view

| Topic | Ruling |
|---|---|
| Hall | members + invited guests, no tickets → table plan optional, no Karten |
| Key facts | title (default „Generalprobe“), date, start time, venue — no doors, teaser, description, picture, price, presale |
| Publishing | never; never on the website, sitemap, page heads, news ties |
| Member sight | whole club from creation: calendar, Start, club hub, read-only Ablauf (Nr. n); mentionable in Aushänge |
| Workbench | lives beside events; *Neu* → Veranstaltung / Generalprobe; same permissions |
| Steps | Ablauf (28/14 days) + Saal & Tische (21 days, dropped by *kein Tischplan nötig*) only |
| Acts | not in Sessionsauftritte „in N Abläufen“; counts as next evening in the Übungsraum, named *Generalprobe*; running-order rules unchanged |
| Live-Regie | fully live as on an event (not Probelauf) |
| Answers | none (like events) |
| Notify | *Benachrichtigen* on creation (default on, club push + club WhatsApp post); date/time/venue move pushes like an entry move |
| Limits | none on count or date |

## Phase 1 — Server

1. `Event.IsDressRehearsal` (bool, default false) + migration; immutable after creation.
2. Create: `PostEvent` takes `isDressRehearsal` (+ `notify`); dress rehearsal validator = title,
   date, start, venue; ticket/public fields refused. Default title „Generalprobe“.
3. `PutEvent`: dress rehearsal ignores/refuses public + ticket fields.
4. Refusals: `PutEventPublished`, `PutEventTicketAvailability`, presale places, event picture
   endpoints (+ gallery-picture), news tie (`NewsService.cs:58` must refuse any unpublished or
   dress-rehearsal event).
5. Member listing: `PublishedEvents.IsListedEntry` → `Event == null || PublishedAt != null ||
   IsDressRehearsal` (all callers: calendar, group calendar, Sight, Lending, club hub, Start,
   occupancy). Announcement mention targets (`AnnouncementMentionTargetsQuery`) same rule.
6. Steps: `EventReadinessFacts` gets the mark; `EventSteps.ReadinessOf` yields only RunningOrder
   + Hall for a dress rehearsal.
7. DTOs carry `isDressRehearsal`: workbench list/detail, calendar entry (GetCalendar, Sight),
   Start entry rows, group calendar, running-order lists (`GetRunningOrdersAsync` → per-act count
   can filter). Ticket facts null for dress rehearsals.
8. Notify: on create with `notify`, reuse the calendar-entry notify path (push to club audience
   + WhatsApp club-group post, `WhatsAppPosts` badge „GENERALPROBE“); date/time/venue change →
   entry-move push. Events stay silent.
9. Club assistant: member calendar facts follow the listing rule; management facts skip
   Eckdaten/Karten for dress rehearsals; kind label „Generalprobe“ (`ClubAssistantFacts.cs:105`).
10. `ActGlanceReader` next evening: unchanged (includes it), returns the mark.
11. Integration tests (business logic only): listing without publish, publish/tickets refused,
    steps set, news tie refused, notify on create, move push, per-act running-order list mark.

## Phase 2 — Club app

1. Workbench: *Neu* choice Veranstaltung / Generalprobe; reduced create/edit form; list +
   detail marked *Generalprobe*; no publish/ticket pane actions (`pane-actions.ts`,
   `event-plan.ts` `isInPreparation`/`publishStateOf` never „offline“); board filter counts
   don't count it as offline.
2. Calendar/Start/club hub: label + glyph „Generalprobe“ (`calendar-copy.ts`, `KkEntryKindGlyph`
   new glyph — no tickets icon); no ticket line (`calendar-agenda-view.ts`,
   `CalendarDetailBody.tsx`); Ablauf in detail via existing `kind==='event'` path.
3. Sessionsauftritte: `acts-runs.ts upcomingRunsOf` skips dress rehearsals.
4. Übungsraum landing Auftritt tile: name *Generalprobe* when the next evening is one.
5. News editor tie picker: server already excludes (published only) — verify.
6. Aushang mentions: card label *Generalprobe*.
7. Help sheets (KkHelp) of workbench + calendar mention Generalprobe.
8. Old-build check (ADR-0031): old build vs new API — kind stays `event`, new field ignored.

## Phase 3 — Website / Live-Regie

- Website: nothing to build (public face needs `PublishedAt`); add one server test that a dress
  rehearsal never reaches public list, detail, sitemap, page head.
- Live-Regie (separate grilling, worktree lucky-valley): its RFC treats a dress rehearsal as an
  evening like an event — *Live starten*, pushes, moves on its own running order.

## Docs

CONTEXT.md entry done; ADR-0050 done; update `docs/` workbench/help references in phase 2.
