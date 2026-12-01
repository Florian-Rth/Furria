---
status: accepted
---

# Group kinds carry their groups' tools, and every group kind is an act kind

Until 2026-12-01 every group (but a management group) had the Probenraum, and an act carried one
of five act kinds fixed in code — Tanz, Rede, Musik, Show, Ablaufpunkt — picked per act. The act
kind decided the training (every dance act had a Probenraum), whether the act belonged to a session
(*Ablaufpunkt* did not), and a built-in planning hint (two speeches in a row). The club's group
kinds — Tanz, Büttenrede, Gesang, Planung / Verwaltung — matched none of that: a Büttenrede hub
showed an empty Probenraum, and a planner could file a Tanz act under a Büttenrede group.
Florian, 2026-12-01: what a group gets must be configurable per group kind, generically (a
Büttenrede studio later); there must be no incompatibility between group kinds and act kinds; make
it simpler.

## The decision

**A group kind switches its groups' tools.** Group tools are a fixed set the app brings (the
first: the Probenraum), switched on or off per kind by the club. A group has exactly its kind's
tools; a group without a kind has none. An act has a Probenraum exactly when its group's kind has
the Probenraum switched on; `acts.edit_dances` covers every Probenraum. Switching a tool off hides
what the group made with it and deletes nothing.

**Every group kind is an act kind; the planners add their own.** Act kinds are one list the club
composes: one per group kind — same name, renamed and archived with it, never edited on its own —
plus own act kinds the planners add for acts without a group (*Ehrung*, *Gastauftritt*). A group's
act has its group kind as act kind, nobody picks it; a group moved to another kind takes the acts
of the running and coming sessions along, ended acts keep theirs.

**An act kind decides only planning.** No training (that is the tool), no session: **an act
without a group is an *Ablaufpunkt*** and timeless, an act with a group belongs to a session. The
one planning setting on an act kind is *nicht hintereinander* (*Muss* / *Möglichst*): it holds in
every evening's running order, like an act wish, and one evening may pause it.

## Considered and rejected

**A Probenraum derived from the act kind (Probenraum = Tanz).** Not generic: a Showtanz kind could
never have it, and every next tool would need its own rule.

**Keep the fixed act kinds and map each group kind onto one** (a group kind setting "performs
Tanz/Rede/Musik/Show/nothing"). Two lists that can disagree, a mapping to keep up, and a migration
that cannot guess that *Büttenrede* means *Rede* — someone would have to set it on prod by hand.

**Act kind picked per act beside the tools.** Lets a Tanz act sit under a Büttenrede group; a
second truth that disagrees with the group.

**Keep *Art verteilen* as a rule of one evening and the built-in speech hint.** With club-made
kinds there is no built-in *Rede*; a rule set once on the kind spares setting it for every
evening.

**Refuse switching a tool off while it holds material, or delete it.** Refusing blocks a
reorganisation for old dances; deleting loses a season's work to a misclick.

## Consequences

Reverses the 2026-10-29 ruling that the act kind decides an act's training. `ActKind` stops being
a code enum and becomes a record; a group kind's act kind is created, renamed, archived and
restored together with it, and act kind names are unique across both sources. `Act.Kind` becomes a
reference that is still stored — ended acts must keep theirs — and for group acts is written only
from the group kind. The session rule moves from the kind to the group (`session_year` is null
exactly for acts without a group). The evening rule *Art verteilen* (`RunningOrderRuleKind.KindSpread`)
and the built-in *two speeches* hint are removed; the planning engine reads *nicht hintereinander*
from the act kinds and an evening's pauses. Group tools are a code enum stored per group kind, so a
new tool is a code change plus a switch, never a migration of groups.
