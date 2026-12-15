---
status: accepted
---

# Clothing is served from stock unless the Kleiderwart opens a batch order

The club's clothing store (CONTEXT.md **Clothing**, RFC 0020) has to answer, for every piece a
member orders, whether she gets it now, gets it later, or gets it with the next collected order to
the supplier. Today the Kleiderwart buys blank garments, keeps a shelf, and now and then collects
orders for one big supplier order. Decided by Florian 2026-12-15: stock first, batches only when
she opts in, and a waiting order says it may take a while.

## The decision

- **Stock is a sum of movements, never a stored count.** For each variant, *on hand* is the sum of
  its signed stock movements — *Receipt* and *Return* add, *HandOut* and *WriteOff* take away, a
  *Correction* goes either way — each naming who booked it and when. *Reserved* is the order lines
  that hold a unit and are not yet handed out; *free* = on hand − reserved, never below 0.
  *Bestand zählen* books the difference between counted and on hand as a Correction; a count is
  never typed over.
- **One unit per order line.** A quantity becomes one line per unit when the order is placed, so
  reserving, waiting, readiness, hand-out and payment are each a fact about one piece.
- **Allocation on placing and on every rise.** On *Bestellen* a line holds a unit if one is free,
  otherwise it waits (*Nicht vorrätig – kann etwas dauern*). Whenever free stock rises — a receipt,
  a cancel, a return, a positive correction, a batch's surplus — the oldest waiting lines of that
  variant are served first, in the same transaction.
- **A batch order is opt-in, for selected articles, and at most one is open.** While the
  Kleiderwart has a *Sammelbestellung* open, new lines of its articles join it instead of stock,
  and their waiting lines join when it opens; every other article keeps the stock flow. A partial
  unique index allows one open batch.
- **Time closes a batch, not a job.** A batch counts as closed once now ≥ its *Bestellschluss*.
  Every check compares against the deadline; the only background job sends the Bestellschluss push
  and records that it did.
- **Arrival serves the batch, then the shelf.** Received counts are booked as receipts, serve the
  batch's lines oldest first, and the surplus goes to the shelf; lines a short delivery leaves
  unserved turn *wartet* and are served by allocation like any other. A batch cancelled before it
  is ordered, or an article taken out of an open one, sends its lines back to the stock flow.
- **Concurrency.** Writes lock the touched variant rows in ascending id order. Placing an order
  takes `FOR SHARE` on the open batch row; opening, editing and cancelling a batch take
  `FOR UPDATE`.

## Considered and rejected

- **A stored on-hand count per variant**: it drifts, and it hides who changed what. The aggregate
  per variant is cheap — counts are small and an index on (variant, kind) covers it.
- **Every order through a batch** (pre-order only): members would wait for the next supplier order
  even when the piece is on the shelf.
- **Refusing an order when nothing is free**: the member has to come back and try again; a waiting
  line with a delay note is served by itself when goods come in.
- **Several open batches** (one per supplier): rejected until a second supplier exists.
- **A job that closes the batch at the deadline**: an order placed between the deadline and the
  job's run would land in a closed batch. Comparing against the deadline has no such gap.
- **A quantity per line with per-unit sub-states**: two models in one. The UI groups equal lines
  back together instead.

## Consequences

- Every path that raises free stock must run allocation in its own transaction; a missed path
  leaves a line waiting although a unit is free.
- Ten shirts are ten lines in storage; every list that shows an order groups them.
- The deadline is read wherever a batch is checked — placing, cancelling, the article read — so
  the deadline and the batch's stage never disagree.
