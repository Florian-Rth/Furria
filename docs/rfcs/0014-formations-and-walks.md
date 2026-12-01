---
rfc: 0014
title: Formations where a step starts, walks the editor times in counts
status: done — device checks owed
github_issue: 110
branch: feat/rfc-110-formations-and-walks (on top of feat/rfc-109-probenraum)
created: 2026-11-30
---

# RFC 0014: Formations where a step starts, walks the editor times in counts

## Summary
In the Probenraum editor a step's **Aufstellung** becomes where everyone stands when the step
**starts** (today: when it ends), so the picture rail reads *1 … n · Schluss*. Changing a step's
Aufstellung no longer creates a walk: dancers switch at the step's start until the editor taps
**Hinlaufen**, which lets everyone walk on a straight line into the step during a **walk** — by
default the last eight counts before the step, arriving as it begins. A walk's start and end move
in counts (*Beginn ‹ ›*, *Ende ‹ ›*) and show on the timeline, so speed and timing follow the music.
Ways keep live drawing and add bend handles for every selected dancer. Four defects go: easing that
depends on edit order, keyframes that stay behind when a step border moves, formation edits that
silently delete a drawn way, and a stage squeezed to a third of the phone.
Follows RFC 0013 (issue #109) on its branch; rulings 2026-11-30 (Florian, below).

## Motivation
Florian, 2026-11-30: "it is not working currently. I can't set it up right via the mobile ui. And it
must be responsive to the timeline (movement speed and when to begin and end what movement)."
Audit of the current code (2026-11-30):
1. A step's picture is the pose at its **end** (`stepPicturesOf`, studio/rehearsal/step-pictures.ts).
   Trainers think in **start** positions — "the step is danced in this formation" — so the rail
   *Anfang, 1, 2 …* reads one off.
2. Every placed move fills the **whole step** (pin at step start + keyframe at step end). Nobody can
   say "stand, then walk on 5–8"; speed is distance ÷ step length. The timeline shows only a tiny
   moves-glyph per step.
3. Drawing a way is a performance capture at 0.5× (`use-way-drawing.ts`): the finger hides the dot,
   one dancer at a time, timing only as exact as the hand, and nothing to fix it afterwards.
4. Easing depends on edit order: `placedAtOf` keeps an existing keyframe's easing, pins are linear,
   so placing step N before N−1 gives N−1 a linear move.
5. Moving a step border (`stepMoved`, `stepEnded`, split, merge in studio-changes.ts) never touches
   tracks; the old end keyframe becomes a stray waypoint and the next drag deletes it.
6. Dragging a dancer in Aufstellung deletes that step's drawn way (`withoutWayOf`) without warning.
7. Long-press means multi-select in Aufstellung but "draw" in Weg; *Alle wählen* and Blick sit two
   levels deep; a way drawn after scrubbing mid-step starts offset from the finger.
8. On a 390 × 844 phone the Üben dock, the picture rail and the tool tiles take ~60 % of the screen;
   the stage sits small inside a padded card. The full-width undo bar covered the front rows (fixed
   before this RFC: a compact *Rückgängig* chip in the header, uncommitted on the branch).

## Rulings (2026-11-30)
- A step's Aufstellung = where everyone stands when the step **starts**. Rail *1 … n · Schluss*;
  *Anfang* is gone (it is step 1's Aufstellung), *Schluss* is where the dance ends.
- **No automatic walks.** A changed Aufstellung switches at the step's start until the editor taps
  **Hinlaufen** on that step. Hinlaufen creates straight walks for every dancer whose place changes.
- Default walk = the **last eight counts before the step**, arriving as it begins (a shorter step
  before it: that whole step). Start and end are adjustable in counts per step.
- Ways: **bend handles** for every selected dancer, and **live drawing stays**.

## Proposal

### Model (@furria/studio, pure and tested)
- **Pictures** — one per timed step at `step.start`, plus *Schluss* at the last step's end. A step
  without its own Aufstellung holds the one before (unchanged rule). Existing dances convert without
  data change: the end of step N is the start of step N+1, the old *Anfang* is step 1's picture.
- **Switch** — a new keyframe easing **`jump`**: the pose holds the previous keyframe until this
  keyframe's moment, then is there at once. Placing a dancer in a step without a walk writes the
  step-start keyframe with `jump`. Backend: `KeyframeEasing.Jump = 5` (validation + merge accept it).
- **Walk into step N** — per dancer: a `linear` pin at the walk start (the pose held from step N−1),
  the arrival at the walk end with `easeInOut`, and, if the walk ends before step N starts, a hold at
  `step.start`. The walk lies inside `[start of step N−1, start of step N]` (Schluss: inside the last
  step). It never reaches into step N: the Aufstellung is where step N starts.
- **Walk window** — derived, not stored: the earliest pin and latest arrival of the step's walking
  dancers. `walkWindowOf(step)` → `{start, end} | null`; `walkInto(step, window)`,
  `walkWindowMoved(step, edge, counts)`, `walkRemoved(step)` are document changes with undo.
- **Counts** — window edges snap to the music's count marks (`countMarksOf`); without a beat grid
  they move in 0.5 s. Default start = the 8th count mark before the step start, clamped to step N−1's
  start; default end = step start.
- **Easing rule** — arrivals of walks are always `easeInOut`, pins and holds `linear`, switches
  `jump`; never inherited from an older keyframe.
- **Borders** — when a step's start moves (start/end edits, split, merge, *Zusammenlegen*), its
  picture keyframe moves with it and its walk keeps its length in counts, clamped to the new bounds;
  pictures of removed steps fold into the step that now starts there.
- **Edits keep ways** — moving a dancer's Aufstellung moves only the arrival (and hold); drawn
  waypoints and bends stay.

### Editor (phone first, same tools inline on a landscape tablet)
- **Aufstellung mode**: stage first — the Üben dock gives way to a small play button beside the
  compact strip; the stage card loses its padding. Rail *1 … n · Schluss*. Caption: step name ·
  *Beginn* (or *Schluss*), plus the walk fact when there is one ("läuft 8 Zählzeiten davor").
- **Selection**: tap a dancer = select; an **Auswählen** toggle makes taps add/remove; *Alle* sits
  beside it. Long-press no longer selects (it stays "draw" in Weg).
- **Tools**: *Formen · Übernehmen · Hinlaufen / Laufen · Weg · ⋯* (Blick, Wer steht hier).
  *Hinlaufen* appears when the Aufstellung differs from the one before and no walk exists; after it
  the tile reads *Laufen* and opens the walk tools.
- **Walk tools** (*Laufen*): the stage shows the walk following the playhead; the strip highlights
  the window; *Beginn ‹ ›* and *Ende ‹ ›* move one count per tap; the caption reads e.g.
  "Zählzeit 1–8 vor Schritt 3 · 4,2 m"; *Nicht laufen* turns it back into a switch.
- **Timeline**: in every editor density the walk shows as a band at the end of the step it lies in
  (blue, with the walk glyph); tapping it opens that step's walk tools. The member timeline (Üben)
  shows the same band, read-only.
- **Weg mode**: handles on every selected dancer's walk (drag = bend that dancer's way); live
  drawing stays on long-press, plays only the walk window at 0.5×, starts from the dancer's place at
  the walk start (fixes the offset), and snaps the arrival to the window end.
- **Undo**: the compact header chip (already built) — no bar over the stage.

### Members
- *Schritte* thumbnails and the step sheet show the **start** Aufstellung of the step and the
  member's own walk out of it (the walk into the next step), "Du läufst in den letzten 8 Zählzeiten
  nach …". Üben's stage keeps following the playhead (switches are instant, walks timed).

## Phases
Each phase leaves the app building with green suites; each fits a ~120k-token session.

### Phase 1 — Start pictures, switches and walks in the model
Goal: @furria/studio and the backend speak the new model; the editor keeps working on it with the
rail relabelled.
Done 2026-11-30: *Schluss* lives at `edit/end` and `edit/end/way` (the old `edit/opening` is gone);
a walk's pieces ease by their place in a run of movement (a lone straight walk eases in and out),
which keeps drawn ways soft; switches and walks only reach the editor's tools in phase 3.
- [x] Backend: `KeyframeEasing.Jump`; choreography validation and merging accept it (endpoint test)
- [x] Studio schema + `poseAt`/`easedProgress` honour `jump` (hold, then arrive at the moment)
- [x] `stepPicturesOf` → pictures at step start + *Schluss*; holds and own-picture rules follow
- [x] Placing a dancer: switch (`jump`) without a walk; arrival + hold with a walk; waypoints kept
- [x] Walk changes `walkInto` / `walkWindowMoved` / `walkRemoved` + `walkWindowOf`, count snapping
- [x] Fixed easing rule (no inherited easing); tests for every rule above
- [x] Editor rail *1 … n · Schluss*, captions; ADR-0047 + CONTEXT.md (Edit page, Aufstellung, walk)

### Phase 2 — Keyframes follow step borders
Goal: re-cutting steps never leaves pictures or walks behind.
Done 2026-11-30: every border change (start/end nudges, split, merge, delete, steps made at the
line) carries the tracks in the same undo step (`tracksFollowingBordersOf`, studio
rehearsal/border-tracks.ts). A moved start or dance end takes its keyframe and the walk into it
along, measured in counts across tempo changes (half seconds without a beat grid); the walk out of
it starts no earlier than the step; holds keep their time. A removed start folds into the next one
(its switch moves there unless the dancer changes there anyway; a walk into it leads into a switch
that follows). A new start squeezes a run of movement across it; a walk that ends before it becomes
the walk into the new step. A walk squeezed by a shorter step does not grow back when the step grows
again (undo does) — windows stay derived (ADR-0047 amended).
- [x] Start/end moves, split, merge, *Zusammenlegen*, step removal retime picture keyframes
- [x] Walks keep their length in counts, clamped; removed steps fold into the next picture
- [x] Swap carries each step's start Aufstellung and the walk into it (today it still carries the
  keyframes inside the step — the walk out and the next step's start); tests for each border change

### Phase 3 — Aufstellung mode on the phone + Hinlaufen
Goal: an editor sets formations and walks on a phone without hunting.
Done 2026-11-30: on the phone the stage has no card and reaches the screen edges, a small play
button sits beside the strip; the tablet keeps dock and panel with the same tools inline. The
walk tools are their own pane (`edit/steps/$stepId/walk`, `edit/end/walk`); *Hinlaufen* walks
everyone whose place changes and who does not walk yet (into the step's walk window when one
exists, else the default), then opens *Laufen* at the walk start. Aufstellung, Weg and Laufen
share one tool block — caption, rail, selection row (*Auswählen* · *Alle* · the selection), one
tile row — so the stage keeps its size between panes; ⋯ holds Blick and *Wer steht hier*.
Laufen's caption reads e.g. "Zählzeit 4–7 vor Schritt 5 · 2,5 m" (the longest way); its rail
lists the steps that have a walk; the walk band on the strip follows in phase 4.
- [x] Stage-first layout (small play button, no dock, unpadded stage card); tablet panel unchanged
- [x] Selection: tap, *Auswählen* toggle, *Alle*; long-press free of selection
- [x] Tools *Formen · Übernehmen · Hinlaufen/Laufen · Weg · ⋯*; *Hinlaufen* creates the default walk
- [x] Walk tools: *Beginn ‹ ›*, *Ende ‹ ›*, *Nicht laufen*, caption fact; stage follows the playhead
- [x] Help texts for Aufstellung and Laufen

### Phase 4 — Walks on the timeline, ways with handles
Goal: timing is visible and ways are shaped without a performance.
Done 2026-11-30: every walk is a blue band in the step lane — on the tall timeline a tinted band
behind the step it lies in with the walk glyph at its arrival (`KkTimeline.Walks`), on the compact
strip a bar along the lane's foot that keeps the current step readable (`KkTimeline.WalkTicks`);
the walk open in *Laufen* is outlined / fills the lane. Tapping a band opens that step's *Laufen*
from Aufstellung, Weg, Laufen and the line; Üben shows the bands read-only. Weg shows bend handles
on every selected dancer's way; *Weg gerade* already acted on the selection. Drawing plays only
the walk window (the step's, else the default), starts from the place held at its start and
stretches a stroke that stops early so the arrival lands on the window end; with the playhead
elsewhere the first hold only brings everyone back to their walk starts, so the dot is always
under the finger (ADR-0047 amended: drawing a way also creates a walk). Checked on act 1 of the
dev copy at 420 × 740 (light/dark), 390 × 844 and a 1180 × 820 tablet, including band taps and a
drawn way (dev data restored afterwards).
- [x] Walk band in the step lane (all editor densities + Üben read-only); tap opens walk tools
- [x] Bend handles for every selected dancer; *Weg gerade* for the selection
- [x] Drawing plays only the walk window, starts from the walk-start place, ends on the window end
- [x] Browser check on 390 × 844 and 420 × 740 (light/dark) and a landscape tablet

### Phase 5 — Members, docs, shots
Goal: members read the new model; docs and suites are in step.
Done 2026-11-30: a member's step is its start Aufstellung plus their own way out of it
(`RehearsalStep.ownExit`, classified by `spotExitOf` in studio rehearsal/step-walks.ts). A walk
into the next step shows its way (bends included) on the thumbnail and in the step sheet, which
reads e.g. "Du läufst in den letzten 8 Zählzeiten zu Schritt 4", "… auf Zählzeit 3–6 vor
Schritt 4", or seconds without a beat grid; when the next Aufstellung only switches the row reads
*du wechselst* with a broad line to the new place; otherwise *Du bleibst auf deinem Platz*. A
viewer without a place gets no line. The landing loop plays the start pictures and ends on
*Schluss*, which offers no "Üben ab hier"; Üben is unchanged. Editor and members share the way
sampler (`wayTimesOf`) and the count span (`walk-span.ts`), which no longer prints "Zählzeit 9–8"
for a walk under one count. Every Probenraum route was shot on act 1 of the dev copy at 420 × 740
(light/dark), 390 × 664 and a 1180 × 820 tablet as the dev admin; the own-walk line and sentence
need a spot holder's login (device check owed).
Follow-up 2026-11-30 (Florian: "no live preview when I play"): while the music plays, the
Aufstellung stage dances live and the pane follows the step at the line (route, rail, caption);
dragging waits for the pause, and the line stays where it stopped — a picture's line room now
reaches from the walk into it until the next step starts.
- [x] Rehearsal model: step = start Aufstellung + own walk out; *Schritte* thumbs and step sheet copy
- [x] Landing loop frames from start pictures; Üben stage unchanged
- [x] CONTEXT.md/ADR cross-check, plan, full suites, every Probenraum route shot

## Risks & alternatives
- **Stored walk windows** (a `walks` list in the choreography document) were considered; derived
  windows need no schema change and cannot disagree with the keyframes. If per-dancer timing starts
  to clash, storing windows is the fallback.
- **Walks reaching into the next step** (dancing while still walking) are not possible by design:
  the Aufstellung is where the step starts. A trainer who wants that makes the walk its own step.
- **`jump` in existing clients**: an older app version would read `jump` as unknown; the app and the
  API ship together (PWA), so no window of mixed versions is planned for.
- Collision-free ways (dancers crossing) stay manual — bend handles are the tool.

## Out of scope
Per-dancer walk timing beyond drawing; collision detection; formation templates beyond *Formen*;
facing per walk (Blick stays per picture).
