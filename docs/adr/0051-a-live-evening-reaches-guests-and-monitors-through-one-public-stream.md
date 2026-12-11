---
status: accepted
---

# A live evening reaches guests and monitors through one public stream that carries its state

On a live evening (CONTEXT.md **Live direction**, grilled 2026-12-09) every *Weiter* of the Regie
must reach three kinds of reader at once: members in the club app, guests at the website's **live
link** — a few hundred phones in one hall, none signed in — and backstage monitors, which carry no
account either.
[ADR-0037](0037-clients-learn-about-other-accounts-changes-through-a-live-change-feed.md)'s change
feed reaches only signed-in accounts and says only *that* something changed. Decided 2026-12-09.

## The decision

- **Signed-in clients keep ADR-0037 unchanged.** The live evening's tables map to one new domain
  change; the club app re-reads the live evening through its change registry, behind that read's
  own gate (a Probelauf only for holders of *Live-Regie führen*).
- **Guests and monitors read one public stream that carries the state itself.** An anonymous NDJSON
  stream with `/api/changes`' framing (`ready`, a `ping` every 20 s, unbuffered, flushed per line)
  sends the live link's evening whole on connect and after every change: which event, *Jetzt*, *Als
  Nächstes*, the order with what is done, and a version that only grows. It carries **exactly what
  the live link shows** — a Probelauf only while no real evening is live, marked as one (amended
  2026-12-11), never an evening the website does not show (a *Generalprobe*) except to a monitor
  paired to it, never findings, never a person. ADR-0037's
  names-only rule exists so the feed leaks nothing a gated read would withhold; this state has no
  gate to protect, so it travels as data and nobody re-reads.
- **A reconnect is a fresh start.** The first line after `ready` is the whole state, so a client
  that was away — the hall's Wi-Fi, a release — is current at once. The evening and its pushes
  still waiting out their ten seconds live in Postgres, so a release during a live evening needs no
  hold.
- **The live link is the website's `/live`, for good, and the guests' only live page.** It shows
  the evening live now, else today's evening (nothing on stage yet, or everything done), else it
  leads to the next event's page, else to the events list. No other page of the website follows
  the evening: the event page stays as it is (2026-12-10). Printed QR codes carry the link and are
  reused every season, so the path is never renamed or retired.
- **A monitor is a paired device, never an account.** The website's `/live/monitor` asks the API for
  a pairing: a short code it shows and a device key it keeps. A Regie device enters the code, which
  binds the key to one evening, a Probelauf included; the monitor then reads that evening's stream
  with its key. The binding ends at *Ende des Abends*, at *Live beenden* or when the Regie removes
  the monitor; an unused code expires within minutes. The key lets a screen see one evening and
  nothing else.

## Considered and rejected

- **A names-only public stream plus a public read** (ADR-0037's shape): every phone in the hall
  re-reads on every *Weiter* — a burst for data that is public anyway, and two moving parts where
  one does.
- **SignalR or WebSockets**: a second real-time technology next to the NDJSON streams the clients
  already read.
- **The event page turning live** (the first ruling, reversed 2026-12-10): guests in the hall
  come through the live link anyway, and nobody else opens the website during the evening — a
  second live page for nobody.
- **The guest event app** for the live page: a new app with its own deployment and address, for
  one page the website can carry.
- **Polling the live page**: late by the poll interval, and the moment of *Weiter* is the point.
- **An address or QR code per evening**: the club prints one code and reuses it (ruled 2026-12-09).
- **Signing a member's account in on the monitor**: an unattended screen backstage would hold a
  person's rights all night.

## Consequences

- `/live` is a contract with paper: changing it breaks every QR code in circulation.
- The stream is a second kind of long-lived anonymous connection; each must stay cheap — one
  in-process state per evening fanned out to every listener, never a query per client.
