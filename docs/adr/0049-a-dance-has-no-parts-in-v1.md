---
status: accepted
---

# A dance has no parts in v1

RFC 0013 phase 13b gave a dance **parts** (*Teile*): named ranges of consecutive steps, made at
the line (*Teil beginnt hier*, *Teil endet hier*, *Name des Teils*, *Teil auflösen*), shown as a
band on the timelines, as headings on the Schritte page and as a loop in *Üben*. Every step
operation had to keep them in line — a split kept both halves in the part, a removed step shrank
its part, the step-removal undo restored parts and hashed them into its fingerprint. Nobody used
them: the production copy of 2026-11-30 holds no part. Florian, 2026-12-01: "I think in v1 we
should remove the parts system. It's just complication."

## The decision

**A dance is its steps in order, nothing more.** No part model, no `act_part` table, no part
endpoints, no part band on the timelines, no part headings on the Schritte page, no part loop in
*Üben* (*Wiederholen* repeats the step). The step menu keeps *Name*, *Tauschen*,
*Zusammenlegen* and *Löschen*.

**Bringing parts back is a fresh build, not a revert.** If groups ask for a grouping of steps
later, it gets its own design; the removed code stays in git history for reference.

## Considered and rejected

**Hide parts in the UI only.** Leaves a table, three endpoints and step logic nobody can reach,
and every future step feature would still have to keep parts in line.

## Consequences

Removed in two phases of RFC 0016 (#113): the web workspace first (it ignores the server's
`parts` field), then the server. The migration `NoDanceParts` stops notifying changes of
`act_part` and drops it; its Down recreates the empty table and its trigger. The step-removal
undo snapshot and fingerprint cover steps only. A pending undo recorded before the release for a
dance that had parts no longer matches its fingerprint and is refused like any stale undo; one for
a dance without parts still matches (the fingerprint lines are the same). Old snapshots with a
`parts` member still read, the member is ignored.
