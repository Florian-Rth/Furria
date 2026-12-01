---
status: accepted
---

# A group's tools and act kind come from its group kind

Until 2026-12-01 every group (but a management group) had the Probenraum, and every act carried
its own act kind, picked per act, which decided its training: every dance act had a Probenraum,
whatever its group was. A Büttenrede group's hub showed an empty Probenraum and its admin could
create a dance. Florian, 2026-12-01: what a group gets must be configurable per group kind,
generic, so a later Büttenrede studio fits the same switch.

## The decision

**The group kind decides what its groups get.** Besides its name it carries:

- **the act kind its groups perform** — Tanz, Rede, Musik, Show — or that they do not perform;
- **its group tools** — a fixed set the app brings (the first: the Probenraum), each one switched
  on or off by the club per kind.

A group has exactly the tools of its kind; a group without a kind does not perform and has no
tools. **A group's act has no kind of its own**: it takes its group kind's act kind, which only
serves planning the evening (running-order rules). Only an act without a group (an *Ablaufpunkt*,
a guest) picks its kind. **Training material follows the tool, never the act kind**: an act has a
Probenraum exactly when its group's kind has the Probenraum switched on. Whoever holds
`acts.edit_dances` edits every Probenraum, not every dance act.

**Changes reach the present, not the past.** A changed act kind — the kind's own, or a group moved
to another kind — reaches the acts of the running and coming sessions; an ended session's acts
keep the kind they had, frozen like their cast. A group with acts of the running or coming session
never becomes one that does not perform until those acts are archived.

**Switching a tool off hides, never deletes.** Steps, songs, videos and Aufstellungen stay; the
Probenraum is back as it was when the tool is switched on again or the group moves back.

## Considered and rejected

**A Probenraum switch derived from the act kind (Probenraum = Tanz).** One setting fewer, but not
generic: a Show kind (Männerballett) could never have the Probenraum, a Tanz kind never go
without, and a Büttenrede studio would need yet another rule.

**Act kind picked per act, beside the tools.** Lets a planner file a Tanz act under a Büttenrede
group. Florian ruled a group performs only acts of its own kind; the per-act kind was a second
truth that could disagree with the group.

**Refuse switching a tool off while it holds material, or delete it.** Refusing blocks a
reorganisation for the sake of old dances; deleting loses a season's work to a misclick.

## Consequences

Reverses the 2026-10-29 ruling that the act kind decides an act's training (group-year
grilling). `Act.Kind` stays stored — the running order reads it and ended acts must keep theirs —
but for group acts it is written only from the group kind: on create, on a move between groups,
and when a kind or a group's kind changes (running and coming sessions only). Group tools are a
code enum stored per group kind, so a new tool is a code change plus a switch, never a migration
of groups. Every Probenraum gate (studio reads and writes, group dances, *Üben*, `acts.edit_dances`
scope) asks the group's kind for the tool instead of `Act.Kind == Dance`.
