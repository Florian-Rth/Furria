# A dress rehearsal is stored as a marked event

In the language a **dress rehearsal** (*Generalprobe*) is not an **event**: it has no tickets,
is never on the website and is no performance. In storage and on the wire it is nevertheless an
`Event` row (calendar entry kind *event*) marked `IsDressRehearsal`. A dress rehearsal shares
everything an evening carries — running order, appearances, table plan, live direction — and all
of that hangs off the `Events` row; a fifth `CalendarEntryKind` would also break every installed
older club app, whose launch path (Start) parses the kind against a closed list of four
(ADR-0031). The mark, not the kind, decides what differs: never publishable, no ticket facts,
listed to members without publishing, only the *Ablauf* and *Saal & Tische* steps, left out of
an act's performance count, announced like a club calendar entry.

## Considered options

- **New calendar entry kind `DressRehearsal`.** Rejected: older installed builds fail to parse
  Start and the calendar, and every evening feature keyed on the `Events` table would need a
  second owner.
- **Unpublished event, no mark.** Rejected: members never see an unpublished event, and it would
  count, step and sell like a real one.

## Consequences

- Every reader of events must ask the mark where a dress rehearsal differs: the public face
  (already safe — it cannot be published), member listing (`IsListedEntry`), event steps,
  ticket facts, news ties, the act's running-order count.
- Older builds show a dress rehearsal as a *Veranstaltung* without ticket facts — acceptable.
