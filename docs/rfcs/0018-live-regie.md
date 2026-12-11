---
rfc: 0018
title: Live-Regie — running the evening live
status: done
github_issue: 118
branch: feat/rfc-118-live-regie
created: 2026-12-09
---

# RFC 0018: Live-Regie — running the evening live

## Summary
On the night, the **Regie** — whoever holds the new right *Live-Regie führen* — runs an event's
running order live: *Live starten*, *Weiter*, *Zurück*, *Live beenden*, and on-the-night changes
(move, take out, add) that change the **real** running order. Members follow on one live view and
from Start; performer groups get exactly two pushes, the **Aufstellen call** and **Reihenfolge
geändert**, each held ten seconds so a slip can be taken back; guests follow at one permanent **live
link** (`/live`) whose QR code is printed once — no other website page goes live; backstage
**monitors** pair by code without an account. A **Probelauf** runs everything for the Regie alone.
Nothing is timed. Grilled 2026-12-09, amended 2026-12-10 (Florian) — rulings in CONTEXT.md **Live
direction** and **Backstage monitor**,
[ADR-0051](../adr/0051-a-live-evening-reaches-guests-and-monitors-through-one-public-stream.md). The
design canvas of 2026-12-04 is direction only.

## Motivation
The running order is planned two to three weeks ahead, confirmed, and then lives on paper on the
night: whoever stands backstage shouts who is next, groups wait in the corridor not knowing how
far the evening is, a dropped act reshuffles everything by word of mouth, and guests have no idea
what comes next. The club app already knows the order, the groups and their members, and can
push to their phones — it only lacks the moment *now*. CONTEXT.md has named *Live direction* as a
real club domain since 2026-09-08; the events workbench lists *Live-Regie* as coming
(`LATER_ITEMS` in `event-board-copy.ts`).

Today (audit 2026-12-09):
1. `RunningOrder` (version as concurrency token, `ConfirmedAt`, `ChangedSinceConfirmed`) and
   `Appearance` (`Position?`, `IsPinned`, `BlockKey?`) know no live state; the planners' PUT
   replaces the whole order under an optimistic version check.
2. Pushes go through `outbox_push` (`PushDispatcher`: calendar expansion, then delivery; rung by
   `PushOutboxSignal`, else polls every 5 s); muting is `muted_push_topic` per `PushTopic`.
   No due-time jobs exist.
3. ADR-0037's change feed streams names only, to signed-in accounts; its NDJSON writing is
   private to `GetChanges` (copied once in `PostRunningOrderSuggestion`).
4. The public event page shows no running order; `PublicFace.IsShownEventAt` drops an event once it
   has ended (`EndsAt` or start + open-ended hours) — the live link needs its own rule, or an
   evening running late would vanish from it.
5. Start's panels come from the server (`StartPanelKind`, parsed by older installed builds against
   a closed list — ADR-0031), except the client-injected `beerDesk` tile.
6. `KkQrCode` (uqr) and the print pattern of `KkLedgerPrintSheet` exist; `apiStream` in
   `@furria/api-client` reads NDJSON and works without a token.

## Rulings (2026-12-09, amended 2026-12-10)
| Topic | Ruling |
|---|---|
| Regie | holders of *Live-Regie führen* (`events.live_direction`), a right of its own; any number of devices at once, all in step |
| Where | *Live-Regie* is its own menu point and a feature on Start: the evening live now, else the events to run (next first; *in Vorbereitung* ones for a Probelauf only); *QR-Code drucken* there |
| Going live | only by *Live starten*, any event, any day; starts with nothing on stage (*Als Erstes*); *Weiter* puts the next act on stage; *Weiter* on the last = *Ende des Abends*; *Zurück* reopens |
| Mistakes | *Zurück* on *Als Erstes* takes *Live starten* back; *Live beenden* at any moment (confirm), unplayed acts stay unticked and unmarked, *Zurück* reopens |
| One at a time | at most one evening live (a Probelauf doesn't count); *Live starten* refused naming the live one |
| Probelauf | everything runs; only holders see it; its pushes go to its starter alone, every call as if in every group, titled *Probelauf*; moves act on a throwaway copy; an event members don't see can only run as one |
| On the night | moves, take-outs and adds change the **real** running order (Ablauf, live link, phones); only acts not yet on stage; a dropped act is taken out, no *fällt aus*; adds pick existing acts (group act or *Ablaufpunkt*), never create; a planner's edit while live changes the same order |
| Findings | while moving the Regie sees the planners' *Konflikt* / *Hinweis*, never blocking; no wishes, rules, *Vorschlag*; nobody else sees findings |
| Pushes | *Jetzt live* (amended 2026-12-11: once at *Live starten*, to everyone who sees the event, topic *Live*; Probelauf → its starter) plus the two performer pushes: *Aufstellen* (once per act, to its group, when the act before goes on stage; act 1's at start; an *Ablaufpunkt* calls nobody) and *Reihenfolge geändert* (every group whose act number changed, a removed act's group included); every push waits 10 s and goes only if still true; *Zurück* sends nothing; no calling again by hand |
| Push topic | one new topic *Auftritte*, heard by members of a group with an act; on by default; switchable |
| Nothing timed | no clock times, durations, meeting points, readiness, changing calls, breaks (*Pause*, *Unterbrochen*) |
| Members | every member who sees the event sees one live view, own acts marked; a live bar above the nav bar on every screen opens it as a drawer (amended 2026-12-11); order only — nothing from the training material |
| Guests | follow at the live link (*Jetzt*, *Als Nächstes*, the rest ticked); no other website page goes live, the event page stays as it is (2026-12-10); no login, no *Merken*; a running Probelauf shows there marked as one while no real evening is live (2026-12-11); an evening the website never shows (a *Generalprobe*, RFC 0017) is for members and monitors only |
| Live link | one permanent website address; shows the evening live now, else today's evening (nothing on stage yet / all done), else leads to the next event's page, else the events list; QR printed once and reused |
| Monitor | no account; shows a code, a Regie device pairs it to one evening (Probelauf included); ends with the evening or when removed; sees what guests see; *Bühne frei* on every *Weiter* |
| Not built | Präsident view, cue cards, WhatsApp posts or assistant answers about the live evening |
| Prod | never changed by Claude; no release hold needed (state and waiting pushes are in Postgres, streams resync on reconnect) |

Decided in the session (Florian may veto):
- **One live evening per event at a time.** Starting the real evening ends a Probelauf running on
  the same event (it is throwaway).
- **Played acts are fixed for everyone while live.** Acts done or on stage keep their place; the
  planners' PUT refuses to move, remove or insert before them (*Dieser Teil des Abends ist schon
  gelaufen.*).
- **An evening without a placed act cannot go live** (*Noch kein Ablauf.*).
- **The list behind the menu point**: the live evening first, then coming events next first, then
  past ones newest first (a Probelauf on a past evening is allowed).
- **Start's live tile is injected by the client from its own read**, like `beerDesk`, so older
  builds never meet a new `StartPanelKind`. Everyone who sees a live evening gets it; holders get
  it also when nothing is live (the next event to run).
- **A live evening stays at the live link past its event's end time**; the event page and the
  events list keep their own rule.
- **Today's evening at the live link**: with several events today, the next one not yet run, else
  the one that ran last.
- **Live link**: website route `/live`, resolved by an anonymous read (`GET public/live-link`); a
  monitor at website `/live/monitor`; neither is in the sitemap.
- **Monitor pairing**: a 6-character code (no ambiguous letters) valid 10 minutes, rate-limited per
  IP; the device key is a random secret sent as a header on the stream.
- **The waiting pushes are visible to the Regie** (who is about to be called, for how long), so a
  slip is seen in time.
- **QR-Code drucken** prints one A4 sheet: the QR code of the live link, the club name and the
  address in words — `KkQrCode` + the print pattern of `KkLedgerPrintSheet`.

## Proposal

### Model (server)
- `LiveEvening` (`live_evening`): `Id`, `CalendarEntryId` (the event), `IsTrial`,
  `StartedByAccountId` (an account, not a person: pushes reach accounts, and an admin may hold no
  person), `StageActId?` (act on stage; for an ended evening the act that was on
  stage), `Phase` (`BeforeFirst` / `OnStage` / `Finished` / `EndedEarly`), `Version` (grows on every
  command and change), `StartedAt`, `EndedAt?`. Unique: one per event; partial unique: one
  non-trial row without `EndedAt`. An ended evening stays (reopened by *Zurück*) until the next
  *Live starten* on that event replaces it — a trial row too, so *Zurück* reopens a Probelauf
  like a real evening (phase 1, 2026-12-10). Reopening a real evening while another is live is
  refused like *Live starten*, naming it.
- `LiveEveningLine` (`live_evening_line`): a Probelauf's copy of the order (`LiveEveningId`,
  `ActId`, `Position`), made at start; a real evening reads and writes `appearance` itself.
- Done / on stage / next are derived from the order and `StageActId`: acts before the stage act
  are done; the next placed act after it is *Als Nächstes*. Commands only touch acts after the
  stage act, so the derived state never rewrites the past.
- `LiveStateMachine` (Core, pure): start/next/back/end over (phase, order, stage act) → new state +
  the push intents it causes (calls, order changes). Tested in Core.
- Pushes: `OutboxLivePush` (`outbox_live_push`): evening, kind (`Call` / `OrderChanged`), act or
  group, baseline number (for *Reihenfolge geändert*), `DueAt` (= now + 10 s), and the ledger
  `live_call` (evening, act) that makes a call once-only. `LivePushRelease` runs in
  `PushDispatcher` before delivery: due rows are re-checked against the current state (call: the
  act is still next and not yet called; order changed: the group's current number differs from the
  baseline, or its act is gone) and expanded into `outbox_push` rows for the accounts listening to
  `PushTopic.Appearances` — or dropped. The dispatcher's wait honours the earliest `DueAt`.
- `PushTopic.Appearances` (*Auftritte*), heard by `PushListener.PerformsInActs` (current member of a
  running group with an act in the running or a coming session) or `RunsLiveDirection`.
- Change feed: `DomainChange.LiveEvening` for `live_evening`, `live_evening_line`, `live_call`,
  `outbox_live_push`; `DomainChange.LiveMonitor` for `live_monitor` (phase 5);
  appearance changes keep marking `RunningOrder`.

### Commands and reads (API)
- Regie (`events.live_direction`):
  - `GET live-direction/events` — the menu list (per event: live / Probelauf running / can go live /
    Probelauf only / no order).
  - `GET live-direction/events/{eventId}` — the Regie read: phase, order with done / on stage / next,
    version, findings, the review input for the drop preview, addable acts, waiting pushes, paired
    monitors.
  - `POST live-direction/events/{eventId}/live` `{ trial }`, then `POST live-evenings/{id}/next`,
    `/back`, `/end`, each with `{ version }`; a stale version answers the current state without
    acting (two tablets pressing *Weiter* move one step).
  - `PUT live-evenings/{id}/upcoming` `{ version, actIds }` — the acts after the stage act in their
    new order: moves, take-outs and adds in one shape. A real evening writes `appearance` and bumps
    `RunningOrder.Version` (+ `ChangedSinceConfirmed`), so an open planner draft meets *Inzwischen
    geändert*.
  - `POST live-evenings/{id}/monitors` `{ code }`, `DELETE live-evenings/{id}/monitors/{monitorId}`.
- Members: `GET calendar/entries/{id}/live` (sight as the evening's Ablauf; a Probelauf only for
  holders) and `GET live-evenings/current` (Start's tile: the live evening she sees; for holders also
  the next event to run).
- Public (anonymous): `GET public/live/stream` (NDJSON per ADR-0051: `ready`, then the live link's
  evening whole on connect and after every change, `ping` every 20 s; with a monitor key the paired
  evening or the pairing code until paired), `GET public/live-link` (where `/live` goes: the live
  link's evening, the next event's page or the events list), `POST public/live-monitors`
  (rate-limited) → `{ code, key }`.
- `LiveStage`: one in-process state per evening, rebuilt once per change-feed batch that touches the
  live link's evening and when the day changes, fanned out to every stream listener — never a query
  per client. The NDJSON writer is extracted from `GetChanges` and shared by all three streams.
- `PublicFace` gains the live link's rule: an event the website shows when it begins stays at the
  live link while its real evening is live, past its end time; `IsShownEventAt` (event page, events
  list) is unchanged.

### Club app
- Menu point **Live-Regie** (`/live-direction`, `events.live_direction`), the Regie screen
  `/live-direction/$eventId` (fixed layout: *Jetzt* large, *Weiter* in brand red, *Zurück*, the order
  with done ticked, waiting pushes, *Live beenden* behind a confirm; before live: *Live starten* /
  *Probelauf*), panes as child routes: monitors `/live-direction/$eventId/monitors`, add act
  `/live-direction/$eventId/add`; *QR-Code drucken* `/live-direction/qr-code`. Moving reuses the
  planner's drag rules (nothing reflows mid-drag) and its client review mirror for the drop preview.
- Members' live view `/calendar/$calendarEntryId/live` (*Jetzt*, *Als Nächstes*, own acts marked,
  the call when it is hers); the calendar entry links there while live; push clicks land there.
- Start: a live tile (client-injected); *Benachrichtigungen › Themen* gains *Auftritte*.
- `LATER_ITEMS` loses *Live-Regie*; Rollen labels *Live-Regie führen*; help sheets for every new
  screen.

### Website
- `/live` is the guests' only live page: it resolves through `public/live-link` and either shows
  the live link's evening, following `public/live/stream` — *Jetzt*, *Als Nächstes*, the rest of
  the order with what is done ticked; before *Live starten* the order with nothing on stage, after
  the end everything done — or navigates to the next event's page or `/events`.
- No other website page follows the evening; the event page stays as it is (2026-12-10).
- `/live/monitor`: shows its pairing code, then the evening very large — *Jetzt*, the call that is
  out, the next acts — and *Bühne frei* for a moment on every *Weiter*; no login, no install gate.

## Phases
Each phase leaves the system intact (builds, tests pass, no half-done migration) and fits a
~120k-token session. Server phases 1–5 add endpoints the club app and website adopt in phases
6–9; the branch is not released in between.

### Phase 1 — The live evening and its commands (server)
Goal: the API starts, advances, takes back and ends a live evening and a Probelauf.
- [x] 1.1 `events.live_direction` in `FurriaPermissions.All`; club app `PERMISSION_KEYS` + Rollen
  label *Live-Regie führen*
- [x] 1.2 `LiveEvening` + `LiveEveningLine` entities, EF configuration, migration with change
  triggers; `DomainChange.LiveEvening`, `ChangedTables`, coverage test green
- [x] 1.3 `LiveStateMachine` (Core, pure): start / next / back / end, Als Erstes take-back,
  reopen after the end; unit tests
- [x] 1.4 `LiveEveningService` + endpoints `GET live-direction/events`,
  `GET live-direction/events/{eventId}`, `POST …/live`, `POST live-evenings/{id}/next|back|end`:
  one real evening at a time (Conflict naming it), members-don't-see → Probelauf only, no placed
  act → refused, real start ends that event's Probelauf, stale version answers without acting
- [x] 1.5 Planners' PUT while live: done and on-stage acts keep their place; deleting the order while
  live is refused, withdrawing an act skips an evening where it was already played
- [x] 1.6 Integration tests per endpoint

### Phase 2 — Changing the order on the night (server)
Goal: the Regie moves, takes out and adds acts among those not yet on stage, seeing findings.
- [x] 2.1 `PUT live-evenings/{id}/upcoming`: real order (appearances, `RunningOrder.Version`,
  `ChangedSinceConfirmed`) or the Probelauf copy; refusals (played act, unknown act, act the
  planners could not place in this evening)
- [x] 2.2 Regie read: findings (`RunningOrderReview.FindingsOf` over the live order), the review
  input of the planner read for the drop preview, addable acts
- [x] 2.3 Integration tests: move, take out, add, Probelauf leaves the real order alone, planner
  draft meets *Inzwischen geändert*

Decided in phase 2 (2026-12-10): a taken-out act stays in the planners' order unplaced (unpinned,
out of its block), so it can be added back and the planners keep their work; a move that splits a
block, or leaves one act of it placed, dissolves that block; a stale version answers *Inzwischen
geändert* (Conflict) — unlike *Weiter*, a lost move must be seen — and an ended evening is
refused as a Conflict too; addable acts are the order's
unplaced acts plus every act the planners could place that evening (not archived, its session);
the review's wishes include the addable acts' own, so the drop preview of an add is
exact; findings name act ids, as a Probelauf copy has no appearance ids; the answer is built after
the live-direction lock is released; every Regie command answers the
full Regie read (findings, cast, addable acts) so the screen needs no second fetch.

### Phase 3 — The two pushes (server)
Goal: calls and order changes reach the right phones ten seconds later, if still true.
- [x] 3.1 `PushTopic.Appearances` + listener flags; club app `PushTopicSchema` + copy (*Auftritte*);
  an older build's push-topic sheet still parses (checked against the last released build)
- [x] 3.2 `OutboxLivePush` + `live_call` ledger; staged by the phase 1–2 commands
- [x] 3.3 `LivePushRelease` in `PushDispatcher` (still-true check, muting, expansion to
  `outbox_push`, wait until the earliest due time); Probelauf → its starter only, titled
  *Probelauf*; push URL → the member live view
- [x] 3.4 Tests: sent after 10 s, dropped after *Zurück* / an undone move, once per act, first act
  at start, *Ablaufpunkt* silent, removed act's group told, muted topic, Probelauf target

Decided in phase 3 (2026-12-10): pushes are staged per act (`outbox_live_push`: evening, kind,
act, number before, due time; one waiting row per act and kind, a new change restarts its ten
seconds and keeps the first baseline). A call is staged by *Live starten*, *Weiter* and every change
of the order (Regie or planner) for the act that is then next and not yet called, so a group moved
or moving up to next is called too; *Zurück* and *Live beenden* stage nothing. An act's number is
its place in the whole order (1-based); an added act has none before, so its group is told. A
group with two changed acts gets one push per act (tag per act). Recipients: current members
(conferring membership) of the act's group listening to *Auftritte*; a Probelauf reaches its
starting account (no person needed), muting honoured. *Auftritte* is heard by a current member of
a live group with an unarchived act of the running or a coming session, and by holders of
*Live-Regie führen*. Push texts: *Aufstellen: {Auftritt}* / *Als Nächstes auf der Bühne –
{Veranstaltung}*; *Reihenfolge geändert* / *{Auftritt} ist jetzt an {n}. Stelle – …* or *… ist
nicht mehr im Ablauf – …*; a Probelauf prefixes *Probelauf · *; both open
`/calendar/{eventId}/live`, live 15 minutes. The Regie read carries `waitingPushes` (kind, act,
due time) and `live_call` / `outbox_live_push` notify `liveEvening`. Old builds: the released
build's topic schema is a closed enum, so its profile topic panel fails on *appearances* until the
schema mismatch reloads it (ADR-0031: this release reworks that sheet); its first-login push ask
treats the failure as done and the launch path is untouched. From this build on, unknown topics
are dropped when parsed. After review: the planners' save and withdraw now run under the
live-direction lock and stage in the same commit; a waiting call for any act but the one now to
call is removed at once (also on *Zurück* / *Live beenden*), so `waitingPushes` shows no stale
call; an order change is dropped once its act is on stage or done; a failing live push is dropped
and logged and never holds up the other pushes; the release takes the lock only when a row is due;
acts without a session count for *Auftritte*. Fixed on the way: `PUT live-evenings/{id}/upcoming`
answered 500 to a null `actIds`.

### Phase 4 — Members and guests follow (server)
Goal: members read the live evening; anonymous clients stream its public state.
- [x] 4.1 `GET calendar/entries/{id}/live`, `GET live-evenings/current`
- [x] 4.2 NDJSON writer extracted from `GetChanges` (also used by the suggestion stream)
- [x] 4.3 `LiveStage` hub fed by the change feed and the day change; `GET public/live/stream`
  (the live link's evening only); `GET public/live-link`; `PublicFace`'s live link rule
- [x] 4.4 Tests: sight, Probelauf hidden from members and the public stream, a never-shown evening
  (unpublished) absent from public, live link resolution (live / today's before and after / next /
  none), a live evening past its end time

Decided in phase 4 (2026-12-10): the member read answers the evening only while it is the real
one (a Probelauf only for holders), else `evening: null` and the order with nothing run; holders see
any event's live view, others need calendar sight (a light check, `CalendarService.SeesEntryAsync`),
an unseen event answers 404; own acts follow the Ablauf's rule (group tie or cast), a holder without
a person sees none marked. `live-evenings/current` carries the live evening the account sees (the
real one first; for holders a running Probelauf) with *Jetzt* and *Als Nächstes* (name, own), and for
holders with nothing live the next event to run (today or later, not cancelled, with a placed order).
The public stream line is `{ kind: ready | evening | ping, evening }`; `evening` is the live link's
evening (event id, title, start, website path, phase — null before *Live starten* — version, lines
with act name, group name and state) or null, and carries no person. Today's evening: the first not
yet run and not yet over, else the one that ran last, else the last that began; only published
events with a venue, not cancelled, with a placed order. `public/live-link` answers `{ target:
evening | eventPage | eventsList, eventPath }`. `LiveStage` rebuilds only while someone listens
(the first listener triggers it, the last one leaving drops the state), from its own lean
projection (no cast or persons), on change batches touching live evenings, running orders, events,
calendar entries, acts, act kinds, groups or venues, and when the club day changes; a failed rebuild
is logged and retried by the day check. The NDJSON writer is `JsonLines` (API), shared by the
change feed, the suggestion stream and the live stream. An evening nobody ends stays at the live
link (the Regie ends it); an evening ending after midnight leaves the link with the day.

### Phase 5 — Backstage monitors (server)
Goal: a screen without an account pairs to one evening and follows it.
- [x] 5.1 `live_monitor` (code, key hash, evening, expiry); `POST public/live-monitors`
  (rate-limited), `POST live-evenings/{id}/monitors`, `DELETE …/monitors/{monitorId}`; monitors
  in the Regie read
- [x] 5.2 Stream with a monitor key: pairing code until paired, then that evening (Probelauf and
  never-shown evenings included); binding ends with the evening or on removal; expired codes swept
- [x] 5.3 Tests: pair, wrong/expired code, removal, end of evening, a key sees one evening only

Decided in phase 5 (2026-12-10): `live_monitor` holds a pending row (code, SHA-256 key hash, code
expiry) that pairing turns into a binding (code cleared, evening, paired at; cascade with the
evening). The code is 6 characters from `23456789ABCDEFGHJKMNPQRSTUVWXYZ`, entered in any case with
spaces or a hyphen, valid 10 minutes, consumed by pairing; a wrong, used or expired code answers
422, an ended evening 404. `POST public/live-monitors` uses the signed-out per-IP limit and sweeps
lapsed codes itself — no background job. *Live beenden* and *Ende des Abends* delete the evening's
monitors, so *Zurück* after the end reopens without them (the screens show a new code). The
monitor sends its key as `X-Live-Monitor-Key` on `public/live/stream`; the stream line gains
`pairing` (`{ code, expiresAt }`) and the kinds `pairing` and `unpaired`; an unknown key, a lapsed
code, a removal or the end sends `unpaired` and closes the stream, and the screen asks for a new
code. A monitor stream re-reads its own evening on every change batch touching the stage and on
the 20 s heartbeat (a handful of screens; guests keep the shared `LiveStage`). The Regie read and
every Regie command answer `monitors` (`monitorId`, `pairedAt`). `live_monitor` notifies its own
domain change `liveMonitor`, so an anonymous pairing request never reloads members' reads or the
guests' stage; monitor streams and the Regie listen to it. Pairing is one conditional update (a
code lapsing under it answers 422); the pending row's expiry is cleared on pairing. Replacing an
evening (the real *Live starten* over a Probelauf, a restarted Probelauf) or taking a Probelauf
back with *Zurück* drops its monitors with it — the binding ends with the evening (Florian may
veto: carrying them over to the real evening is the alternative).

### Phase 6 — The Regie in the club app
Goal: a holder runs an evening from the menu point and from Start.
- [x] 6.1 Schemas, requests, change-feed keys `liveEvening` and `liveMonitor`; menu point *Live-Regie*
  (`MANAGE_SECTIONS`, area handover); `LATER_ITEMS` without *Live-Regie*
- [x] 6.2 `/live-direction` list; `/live-direction/$eventId` Regie screen: *Live starten* /
  *Probelauf*, *Weiter*, *Zurück*, *Live beenden* (confirm), order with done / on stage / next,
  waiting pushes, refusals said in place
- [x] 6.3 Help sheets; browser check on the dev DB (two tablets in step, stale press)

Decided in phase 6 (2026-12-10): the Regie screen is a fixed two-column desk on tablets (one
column on phones): *Jetzt* as a new `KkLiveNow` panel (badge Live / Probelauf / Nicht live /
Beendet, the act now or *Als Erstes*, *Als Nächstes*), the waiting pushes with a live countdown
(*Keine* when empty), and the order (number, group, done ticked, *Bühne*, *Als Nächstes*). The
action bar carries *Live starten* / *Probelauf* before live, *Weiter* (on the last act *Ende des
Abends*) and *Zurück* while live, and after the end the start again plus *Zurück*; *Live beenden*
sits in the header behind a confirm. A refusal (server message) and why *Live starten* is not
possible (*in Vorbereitung*, *Noch kein Ablauf*, *abgesagt*) are said in the action bar's context
line; a refusal is shown only while the evening's version is the one it was refused at. Every
command answers the full Regie read, which replaces the cached read; one mutation scope per event
queues presses, so a second device's or a double press meets a stale version and moves one step.
The list groups *Jetzt live* / *Demnächst* / *Vergangen*. Browser-checked on a copy of the dev DB
(two tablets in step, a simultaneous double press = one step, end and reopen, phone dark).

### Phase 7 — On the night in the club app
Goal: the Regie moves, takes out and adds acts, pairs monitors and prints the QR code.
- [x] 7.1 Moving with the planner's drag rules and findings at the drop spot; *Herausnehmen*
- [x] 7.2 `/live-direction/$eventId/add` (existing acts only); `/live-direction/$eventId/monitors`
  (*Monitor verbinden* by code, *Monitor verbunden*, remove)
- [x] 7.3 `/live-direction/qr-code` print sheet (`KkQrCode` + print pattern); help sheets

Decided in phase 7 (2026-12-10): the desk's order is a numbered list in two parts — played acts
(done ticked, the stage act marked) above, the upcoming acts below with a drag grip and
*Herausnehmen*; only the upcoming list is a drop area. Moving reuses `usePlannerDrag` and the
planner's review mirror over a draft whose played acts are pinned: the dragged row shows the
conflicts at the drop spot, rows carry *Konflikt* / *Hinweis* from the server's findings, nothing
blocks. Every drop, take-out and add sends `PUT …/upcoming` at once (optimistic, one queue with
the commands; a change is refused while another is on its way, so a stale version never goes
out). *Herausnehmen* has no confirm but an undo notice that puts the act back at its old place;
*Hinzufügen* (order's panel action while running) opens the add screen, a tap puts the act at the
end and returns to the desk. Monitors: a desk panel lists paired monitors with *Monitor
verbinden* → the monitors screen (code field, list, *Monitor trennen*). *QR-Code drucken* is the
list screen's header action; the sheet carries the club name, the QR code of `https://furria.de/live`
and the address in words (`KkLedgerPrintSheet` gained `caption`; `KkIcon` gained `monitor`).
Not browser-checked yet (owed with phase 8's device checks).

### Phase 8 — Members' live view and Start
Goal: every member who sees the evening follows it; performers get their calls.
- [x] 8.1 `/calendar/$calendarEntryId/live` (*Jetzt*, *Als Nächstes*, own acts marked, her call);
  link from the calendar entry while live; push click target
- [x] 8.2 Start live tile (client-injected from `live-evenings/current`): live view for members,
  Regie for holders, next event to run for holders when nothing is live
- [x] 8.3 *Auftritte* in *Benachrichtigungen › Themen*; help sheets

Decided in phase 8 (2026-12-10): the members' live view is the Regie desk's layout without its
controls — `KkLiveNow` (shared `nowViewOf`) and, for a viewer with acts that evening, a panel
*Deine Auftritte* (per own act: *Aufstellen* when it is next while running — her call —, *Auf der
Bühne*, *Gelaufen*, *Noch n Auftritte davor*, before the start *An n. Stelle*, after an early end
*Nicht gelaufen*); beside it the whole order numbered, done ticked, the stage act marked, own
acts gold with *Dein Auftritt*. It needs no person (a holder's Probelauf push lands there too);
the server's sight decides. Both member reads follow the change feed (`liveEvening`). The
calendar entry's foot gains *Live verfolgen* while `live-evenings/current` names that entry.
Start's live tile is not a `BoardPanel`: it is a full-width cell above every tile (it leads while
live), from its own read — *LIVE · EVENT* (or *PROBELAUF*) with *Jetzt auf der Bühne* and *Als
Nächstes* (own acts marked, the tile on attention when hers is called), opening the live view for
members and the Regie for holders; with nothing live holders see *LIVE-REGIE* with the next
event to run. The *Auftritte* topic itself came with phase 3; phase 8 adds help (Start, live view,
Profil › Themen). Browser check owed with phase 10.1.

Amended 2026-12-11 (Florian): the live view is no screen any more. While an evening is live a
**live bar** (`KkLiveBar`, the shell's new `live` slot) floats above the nav bar on every screen
except fullscreen ones, screens with their own foot action and while the keyboard is up: *LIVE* (or
*PROBELAUF*), the act on stage and *Als Nächstes*; red *Aufstellen: …* when the viewer's own act is
next. Tapping it opens `?sheet=live` — the same `KkLiveFollow` order in a full-height sheet, with
*Zur Regie* for holders. The *Deine Auftritte* panel (and its *Aufstellen* / *Danach für dich*
states) is gone too: own acts are only marked in the order, the call lives in the bar.
`/calendar/$calendarEntryId/live` is gone; pushes open
`/calendar/{id}?sheet=live`, the calendar entry's *Live verfolgen* opens the sheet, and Start's
tile is left only for holders with nothing live (*LIVE-REGIE*, next event to run).

Amended 2026-12-11 (Florian): a third push, **Jetzt live** (`LivePushKind.Started`, no act —
`outbox_live_push.act_id` nullable, migration `LiveStartPush`), staged at *Live starten* with the
same 10 s wait and dropped if the evening is no longer live then. A real evening reaches every
account whose person sees the event (`CalendarPushRecipients.SeersAsync`) on the new topic *Live*
(`PushTopic.LiveEvenings`, heard by the calendar audience and Regie holders, served in
`newerTopics`); a Probelauf only its starter, *Probelauf · *-prefixed. It opens
`/calendar/{id}?sheet=live`; the Regie's waiting pushes leave it out.

### Phase 9 — The website
Goal: guests and monitors follow without an account; no other website page changes.
- [x] 9.1 Website client gets `apiStream`; `/live` resolves and navigates when it shows no evening
- [x] 9.2 `/live` shows the evening (*Jetzt*, *Als Nächstes*, ticked order; nothing on stage
  before the start, all done after the end) and follows the stream
- [x] 9.3 `/live/monitor` (pairing code → evening, *Bühne frei* on every *Weiter*); both routes out
  of the sitemap and prerender

Decided in phase 9 (2026-12-10): `/live` sits in the site chrome; its loader reads
`public/live-link` and redirects to the event page or `/events`, the page follows
`public/live/stream` with reconnect (1 s doubling to 30 s, paused while the tab is hidden, at once
when back online, restarted when no line came for 50 s) and re-resolves the link when the stream's evening turns null. It shows a header
(title, date, *Zur Veranstaltung*), `KkLiveNow` (before *Live starten* the first act quiet, while
running *Jetzt* / *Als Nächstes*, after the end the last act played) and the numbered order (done
ticked, stage act selected). `/live/monitor` is outside the site chrome: it registers once, keeps
its key in local storage, sends it as `X-Live-Monitor-Key` (the shared client's stream gains
optional `headers`), shows the code split 3 + 3, and on `unpaired` forgets the key and registers
again; paired, it shows the stage act in the display size, *Aufstellen* (the act called — the next
one, act 1 before the first *Weiter*), the next three acts, and *Bühne frei!* full-screen for 10 s (was 4 s, lengthened 2026-12-11) whenever the stage act
changes; it holds a screen wake lock. Both routes are noindex app-shell pages — not in
`STATIC_PAGES`, so neither prerendered nor in the sitemap. Browser check owed with phase 10.1.

### Phase 10 — Wrap-up
Goal: checked end to end on the dev DB, documented.
- [x] 10.1 End-to-end browser check on the dev DB (prod copy, never prod): Probelauf with pushes to
  its starter, real run with a group's phone, a take-out within 10 s, guest page via `/live`,
  monitor pairing; shots phone 420×740 + tablet + desktop × light/dark
  - found and fixed: waiting pushes name their act and group themselves (a taken-out act read
    "Ablaufpunkt"), the countdown is its own facet so a phone keeps it; after an ended Probelauf a
    header action starts a fresh one; the backstage monitor fills the screen (stage act at poster
    size, the call at display size beside *Danach*)
- [x] 10.2 Old builds: the last released club app opens against the new API (Start, push topics,
  calendar entry)
  - found and fixed: the old build failed `GET /api/push/topics` (a shell read) on the new
    *Auftritte* topic; topics after *Intakes* now travel in `newerTopics` (ADR-0031 amended)
- [x] 10.3 Docs: CONTEXT.md and ADR-0051 match what was built; `web/apps/event-app/README.md` no
  longer promises the live order (the website serves guests); memory

## Risks & alternatives
- **Push timing**: the dispatcher polls every 5 s today; without waking at the earliest due time
  a call could leave at 15 s. Phase 3 makes the wait due-aware.
- **Load on the night**: a few hundred anonymous streams in one hall; one in-process state per
  evening fanned out keeps each cheap (ADR-0051). Rate limits guard pairing, not the stream.
- **Hall Wi-Fi / mobile reception**: every client resyncs from the first line after `ready`;
  Regie commands carry a version, so a press from a device that was away cannot jump twice.
- **Concurrent planners**: a planner draft open during the evening meets *Inzwischen geändert*
  after every Regie change — intended, the order is one truth.
- **RFC 0017 (dress rehearsals)** marks `Event.IsDressRehearsal`; a *Generalprobe* runs fully live
  but is never published, so the public rules (published only) keep it off the website without
  depending on the mark. Whichever RFC merges second rebases its listing checks on the other.
- Rejected (grilling and ADR-0051): one fixed operator device; automatic start; readiness, timed
  calls, breaks; a *fällt aus* mark; SignalR; a QR code per evening; signing an account in on the
  monitor; a WhatsApp post at *Live starten*; the event page turning live (2026-12-10).

## Out of scope
- Music playback from the Übungsraum on the night.
- Anything timed (stage times, durations, delays shown to guests).
- A Präsident or lectern view, cue cards, announcement texts.
- Table cards printed from the Tischplan.
- Live answers from the club assistant; WhatsApp posts about the evening.
- Live updates on any other website page (event page, events list): the live link is the guests'
  page in the first version (2026-12-10).
