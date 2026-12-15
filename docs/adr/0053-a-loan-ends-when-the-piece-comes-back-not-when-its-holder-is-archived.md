---
status: accepted
---

# A loan ends when the piece comes back, not when its holder is archived

The clothing store (CONTEXT.md **Clothing**, RFC 0020) lends some articles — *Leihgaben*, a guard
uniform say — free of charge. Handing one out opens a **loan**: person, variant, since. Since
2026-11-19 archiving a person **closes her out in one act**: every tie still running ends on one
last day (CONTEXT.md **Archived person**). A loan looks like such a tie, but ending it on paper
does not bring the uniform back. Decided by Florian 2026-12-15.

## The decision

- **A loan ends only when the piece comes back or is retired.** *Zurückgenommen* ends it and books
  a *Return* stock movement, which frees the unit and runs allocation; *Ausgemustert* ends it with
  no stock movement. Nothing else ends a loan.
- **Archiving does not end it.** It is the one person-linked fact archiving leaves open. The
  archive preview and confirmation list her open loans, so the archiver sees what is still out.
- **Archiving cancels what was never handed over.** Her clothing order lines not yet handed out
  are cancelled and their units freed; nothing she does not hold stays reserved for her.
- **Loans to take back are derived.** An open loan whose holder is not **active in the club** —
  archived or not — or of a group-only article whose holder is no longer in one of its groups, is
  a loan to take back: a to-do (`LoanToTakeBack`) for holders of `clothing.manage`, never a stored
  flag. It is the clothing counterpart of the **key to take back**.
- **Pieces out before the app** are recorded with *Leihgabe eintragen*: a loan without an order
  line and without a stock movement, since they never left the app's shelf.

## Considered and rejected

- **Archiving ends the loan like every other tie**: the record would say the uniform is back while
  it hangs in her cupboard, and nobody would ask for it.
- **Archiving refuses while a loan is open**: the club decides that a person is done; a missing
  uniform must not keep her on the register's default view.
- **A loan as a dated period ended on a last day** (like a key holding): a key holding is a fact
  about trust and may end on paper; a loan is a fact about a physical piece, and only the piece
  coming back ends it.

## Consequences

- Archiving is no longer "every running tie ends": loans are the stated exception, and the archive
  preview grows an `OpenLoans` and an `OpenOrderLines` list.
- Restoring a person reopens nothing, as before; her loans simply were never closed.
- **Person deletion** is not decided here: what it does to her loans is left to the deletion
  rules (CONTEXT.md **Person deletion**).
