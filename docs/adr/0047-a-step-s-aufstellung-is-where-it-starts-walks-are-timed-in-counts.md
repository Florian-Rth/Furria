---
status: accepted
---

# A step's Aufstellung is where it starts; walks are timed in counts

RFC 0013 made a step's Aufstellung the picture at its **end**, with one more picture, *Anfang*,
before the first step, and every placed dancer moved across the **whole** step. On 2026-11-30
Florian could not set formations up on the phone, and the movement did not follow the music:
nobody could say "stand, then walk on 5–8". Trainers think in start positions — "this step is
danced in this formation".

## The decision

**A step's Aufstellung is where everyone stands when the step starts.** The pictures are one per
step at its start plus *Schluss* at the end of the dance; *Anfang* is gone, it is the first step's
Aufstellung. Existing dances keep their keyframes unchanged: the end of step N is the start of
step N+1.

**A changed Aufstellung switches; it never walks by itself.** Placing a dancer without a walk
writes a keyframe at the step start with the easing **`jump`**: the dancer holds the place before
until that moment and is then there at once. Only *Hinlaufen* creates walks.

**A walk lies in the step before and arrives as the step starts.** Per dancer it is a pin where
the walk starts (the place held from before), the drawn waypoints, the arrival and — when it
arrives early — a hold at the step start. It never reaches into the step itself. By default it is
the last eight counts before the step (the whole step before when that is shorter); its start and
end move one count per tap, snapping to the music's count marks, or half a second without a beat
grid.

**The walk window is derived, never stored.** It reaches from the earliest pin to the latest
arrival of the step's walking dancers; moving an edge retimes every walk of the step with it, so
drawn ways stretch instead of breaking.

**Easing follows the keyframe's role, never an older keyframe.** A walk's pieces ease by their
place in a run of movement — a lone piece eases in and out, a longer run eases in at its first
piece and out at its last; pins and holds are linear; switches jump. Moving an Aufstellung moves
only the arrival and the hold; waypoints and bends stay.

## Considered and rejected

**Store walk windows in the choreography document.** A second source of truth that can disagree
with the keyframes and needs its own merging; derived windows need no schema change. If
per-dancer timing ever clashes with one window per step, storing windows is the fallback.

**Walks reaching into the next step.** Then the Aufstellung would no longer be where the step
starts. A trainer who wants dancing while walking makes the walk its own step.

**Keep end pictures and add a timing per move.** The rail would stay one off from how trainers
think, and every placed dancer would still move automatically.

## Consequences

`KeyframeEasing` gains `jump` (stored by name in the choreography document, so no migration).
Clients older than this change would not know `jump`; the app and the API ship together as one
PWA. Step pictures sit at step starts, so a picture keyframe on a song border belongs to the song
the step starts in; only *Schluss* belongs to the song the dance ends in. Re-cutting steps must
move picture keyframes and walks with the borders (RFC 0014 phase 2).
