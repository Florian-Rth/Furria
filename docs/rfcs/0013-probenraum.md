---
rfc: 0013
title: The Probenraum — the dance studio reworked for how groups really build a dance
status: done — device checks owed
github_issue: 109
branch: feat/rfc-109-probenraum
created: 2026-11-28
---

# RFC 0013: The Probenraum — the dance studio reworked for how groups really build a dance

## Summary
The dance studio becomes the **Probenraum** (Beta): one place per dance, reached from the group
hub, with four pages — landing, *Üben*, *Schritte* and, for editors, one **editor** plus
*Einstellungen*. The editor is the dance's growing song chain on the shared centred-"now"
timeline; every tool acts at the line. Hall mode, evenings, the step-setup wizard, the details
pages, the separate music/video pages and the final-file concept go. The cast becomes the whole
group. Five assistive features make the editor easier: shortest ways for presets, an undo bar
instead of confirmations, feedback on "Schritt endet hier", a smarter "1", and steps that follow a
new music version one by one.
Design: canvas https://claude.ai/artifact/ALcwaPM5nyNTC4zM64AciQ · page plan
`plan/club-app/probenraum.md` · decisions [ADR-0045](../adr/0045-an-act-is-danced-by-its-whole-group-the-same-every-evening.md),
[ADR-0046](../adr/0046-a-dance-s-music-is-a-chain-of-songs-replaced-in-place.md) · glossary
`CONTEXT.md` (Act, Probenraum, Appearance, Music, Step, Trainer video, Edit page, Spot).

> **Later (2026-12-01, [RFC 0015](0015-group-tools.md), [ADR-0048](../adr/0048-group-kinds-carry-tools-and-are-act-kinds.md)):**
> the Probenraum no longer hangs on the act kind *Tanz*. It is a **Werkzeug** switched on per
> Gruppenart; a group whose kind has it gets a Probenraum for every act with a session, and
> `acts.edit_dances` covers every such group. Where this RFC says "dance acts" or "kind Dance",
> read "acts of a group with the Probenraum".
>
> **Later (2026-12-01, [RFC 0016](0016-no-parts-in-v1.md)):** dance parts (*Teile*, phase 13b) are
> removed completely ([ADR-0049](../adr/0049-a-dance-has-no-parts-in-v1.md)).

## Motivation
The studio grew phase by phase (RFC 0001–0003) into ~45k lines across 17 routes: a score desk,
a one-job-at-a-time editor, a step-setup wizard, music and video pages with a waiting final file,
hall mode, per-evening variants and roll call. Members meet "Sessionsauftritte" as a data type.
Trainers must understand the tool's structure before they can work.

Groups really work like this (Florian, binding): pick a motto, find the first song, crop it, make
the first steps, add the next song, more steps — while the group already trains what exists, the
trainer builds more at home; songs get re-cropped and steps swapped throughout. The tool must be
made for exactly that, mobile first, around the centred-"now" slider.

## Proposal

### Pages and routes
```
Group hub        one Probenraum row per dance of the relevant session · "Frühere Sessionen" · "Neu anlegen"
/acts/$actId              Landing — stage loop, Üben, training tile (date + own answer),
                          next-performance tile (date + place), Schritte row; read-only after the session
├─ practice               Üben — one version of the dance for everyone
├─ steps                  Schritte — list by parts + step sheet ("Ab hier üben"); editors get one pencil
├─ edit (+ child routes)  THE editor — sheets are child routes (edit/songs/new, edit/songs/$songId, …)
└─ settings               Name · Plätze (holders, "tauschen", "Darf bearbeiten") · Archivieren
```
| Today | Becomes |
|---|---|
| `acts/$actId/evenings/$eventId/{practice,edit}` | deleted |
| `acts/$actId/music`, `/videos`, `/steps/setup` | deleted — merged into the editor |
| `acts/$actId/training`, `/trainings/$trainingId` | deleted — hall mode gone |
| `acts/$actId/details` (+ children) | deleted — settings to `acts/$actId/settings`, roll call to the calendar |
| `/groups/$groupId/acts` | deleted — "Frühere Sessionen" in the group hub |
| `/acts` (planners' catalogue + wishes) | moves next to the running order |
| — | added: `acts/$actId/steps`, `acts/$actId/settings` |

### Domain changes (glossary updated 2026-11-28)
- **Cast = the whole group** for every act; spots are held by group members, a member may hold none
  (ADR-0045). `act_cast_change` goes; the Ash-Wednesday freeze stays.
- **Appearance = the act's place in one running order**, created by planners. Evening cast, evening
  spots, evening copies of the choreography and the group's own join/withdraw go, with their data;
  the planner checks the group minus *Nein* answers (ADR-0045).
- **Steps have their own end**; music may stay without steps before, between and after them. Üben
  plays through a gap ("Noch ohne Schritt", stage holds); Schritte shows it as one quiet row.
- **Aufstellung of a step = where everyone stands when it ends**, plus one *Anfang* picture. Stored
  keyframes are unchanged; a step without its own holds the previous one; nothing moves in a gap.
- **Music = a chain of songs** (ADR-0046): add (several files at once), remove, reorder (song list),
  crop, **Teilen** (split exactly at the line into two songs of one file), **Ersetzen** (finds the
  song in the new file, offers to take neighbouring songs along and merges them; immediate, undo
  bar; no match → "Als neuen Song anfügen"). Working mix vs final file, *Probehören* and adoption go.
- **Trainer videos:** per step the video filmed latest wins (recording time, else upload time);
  "Für diese Schritte nehmen" puts one on top. Per-step clip editing, video split and a part's main
  video go.
- **Attendance marks** move into the calendar entry ("Für andere eintragen" for the group's
  admins); open spots and training mode are retired.
- **Practice resume** is kept on the server per person and act (replaces `practice-memory`
  localStorage), so "Üben ab Schritt N" follows the person across devices.
- **Stage size** stays club-wide. **Versions:** one history (the editor's *Verlauf*).
- **Copy:** "Sessionsauftritt" leaves member-facing copy; the dance's own name is used.

### The editor
One screen around the shared `StudioTimeline` (lanes: Musik, Schritte, Video; centred "now" line;
pill on the line). The stage/video picture zone sits above, the dock below (tempo · back · play ·
next · Wiederholen), then the **context tool row** for what is under the line:

| Under the line | Tools |
|---|---|
| a step | Teilen · Aufstellung · ⋯ (Name, Tauschen, Zusammenlegen, Löschen, Teil beginnt hier) |
| music without steps | Schritt beginnt hier → playing: **Schritt endet hier** (big), Früher/Später, Fertig |
| a song (tapped) | Zuschneiden · Teilen · Ersetzen · Entfernen; song list (music-lane icon) for order and add |
| "+ Song" | Song hinzufügen (one file → Anfang hier / Ende hier / Fertig; several → appended whole) |
| a video (tapped) | Prüfen (when unsure) · Für diese Schritte nehmen · Löschen |
| steps without music | Zurückholen · Einzeln … · Löschen |

Aufstellung: picture rail (Anfang, Schritt 1…n), presets Linie · Kreis · Block · Reihe quer ·
Reihe tief + Spiegeln, Alle wählen, long-press selection with chip, Übernehmen (previous step by
default), ways drawn with the finger, "Wer steht hier" (holders via list with "tauschen"), facing
compass. Header: title, "Gespeichert", ⋯ (Verlauf, Einstellungen). Tablet landscape: left two
thirds stage + wider timeline + transport with time readout; right third a panel with video,
caption and every tool inline (no sheets). Portrait uses the phone frame.

### Assistive features (chosen 2026-11-28)
1. **Kürzeste Wege** — applying a preset assigns slots by optimal assignment (Hungarian, n ≤ ~40) of
   current to target positions instead of spot order, so straight ways never cross; one undo.
2. **Undo bar** — after every destructive or far-reaching edit a bar names what happened ("Song 2
   gekürzt · 2 Schritte ohne Musik") with "Rückgängig", until the next action. Built on
   `edit-history`; server-side music replacement keeps a one-level undo snapshot. Replaces every
   "Wirklich?" dialog in the editor.
3. **Tap feedback** — "Schritt endet hier" flashes the new border blue, shows "Schritt 4 · auf 1" on
   the line and plays a soft click through the mix player (iPhone Safari cannot vibrate).
4. **A smarter "1"** — `BeatTracker` scores which beat phase is the bar's "1" (accent and low-band
   energy per phase) and uses it only with a clear margin; existing act audio is re-analysed once;
   songs whose beat was set by hand keep it. Step taps snap to that grid.
5. **Steps follow a new music version one by one** — on *Ersetzen*, each step border is matched
   locally (sound-profile window around the old border, searched around the song-level offset);
   keyframes follow their borders piecewise; videos re-match by their own sound; a border below
   the confidence threshold keeps the song-level position and is flagged (gold) until an editor
   touches it.

### Data and API (summary)
| Area | Change |
|---|---|
| `act_cast_change` | dropped (data deleted); cast = group members |
| `appearance_cast_change`, `appearance_spot`, `choreography.appearance_id` copies | dropped (data deleted) |
| evening endpoints (`acts/{id}/evenings/*`), `RunningOrderLineDetails.EveningChanges` | removed |
| act training attendance `acts/{id}/trainings/{c}/attendance/{p}` | moves to `calendar/entries/{id}/attendance/{p}` |
| `act_step` | + end anchor, + `needs_check`; gaps allowed, overlaps refused |
| `act_song` | one cut per song (multi-piece songs migrate to several songs); + replacement endpoints with one-level undo |
| `act_final_track(_alignment)` | dropped; an adopted final file becomes the act's one song |
| `act_video` | + `preferred_at`, + `needs_check`; clip columns and split endpoint removed; `act_part.main_video_id` dropped; `act_video_removal` keeps a one-level undo of a deleted video |
| `practice_position` | new (person, act, step) + GET in studio read model, PUT endpoint |
| `MediaAudioFacts` | first beat = the bar's "1" when confident; one-off re-analysis of act audio |
| group acts read model | + own spot number, step and video counts, earlier seasons |

## Phases
Each phase leaves the system intact (builds, tests pass, no dangling references) and fits a
~120k-token session. Backend/model foundations come first while the current screens keep working;
then the new screens replace the old ones page by page; every phase deletes what it replaced.
Every new screen ships with its "?" help sheet and is checked at 420×740 and 390×664, light and dark.

### Phase 1 — Cast is the whole group
Goal: an act's cast is its group everywhere; nothing can add or remove single people.
- [x] Migration drops `act_cast_change`; cast readers (catalogue, studio, glance, running order, attendance "concerns") use group members
- [x] `PutAct`/`PostAct` lose cast changes; spots accept only members of the act's group (refusal otherwise)
- [x] Co-editors: only group members; leaving the group ends it
- [x] Club app: cast editing removed from `ActPane` (catalogue, details, group acts); spot pickers list group members
- [x] Tests: cast = group incl. frozen cast after Ash Wednesday; spot holder must be a group member; running-order findings with group cast

### Phase 2 — One version for every evening
Goal: an appearance is only a place in the running order.
- [x] Club app: evening UI removed (`ActEvening*`, `studio-evening`, evening routes, score evenings list, evening choreography versions)
- [x] Backend: `ActEveningService`, evening endpoints and `SpotCasting`/`EveningCasting`/`EveningChange` removed; `GetActStudio` without evenings
- [x] Running order: `EveningChanges`, lost-evening-change conflicts and evening-cast findings removed; checks use group minus *Nein*; group join/withdraw paths removed (planner's open-appearances endpoint kept — the archive notice still feeds it)
- [x] Migration drops `appearance_cast_change`, `appearance_spot`, evening choreography copies and `choreography.appearance_id`; `ChangedTables`, `ReferencesToPerson`, final-track rewrite and spot removal loops updated
- [x] Tests: running-order tests and fixtures without evening cast; gate allowlist and wire-name tests updated

### Phase 3 — Attendance marks in the calendar; hall mode out
Goal: group admins mark members in the calendar entry; hall mode and roll call are gone.
- [x] Endpoints `PUT/DELETE calendar/entries/{id}/attendance/{personId}` (group admins of the entry's group, same rules: stored as her answer, "eingetragen von", own answer replaces, undo restores); act training attendance endpoints removed
- [x] Calendar entry detail: "Für andere eintragen" sheet (group members, Ja / Nein, trail) for trainings with Zu-/Absage
- [x] Studio read model without trainings/open spots; glance keeps next training date + own answer
- [x] Club app: `act-training/` folder, training routes, `ST/hall`, `KkHall`, Üben's "Gruppentraining" and the score hall door removed
- [x] Tests: marking permissions and replacement rules on the calendar endpoints

### Phase 4 — Steps with their own end
Goal: steps may leave music without steps; overlaps are refused; current screens keep working.
- [x] Migration: `act_step` end anchor (filled from the next step's start / end of music), `needs_check`
- [x] Endpoints: create with start + end (inside a step = split as today), move start/end, overlap refusal; placement flags for ends ("ohne Musik")
- [x] `@furria/studio`: document steps carry their end; step-list, count and practice models handle gaps (Üben plays through, "Noch ohne Schritt"); current editor/setup create contiguous steps with ends
- [x] Tests: gap creation, overlap refusal, split keeps ends, migration fill (backend); gap handling in step and practice models (studio)

Decided while building (2026-11-28):
- `POST acts/{id}/steps {startSeconds, endSeconds}` → `{stepId}`; a new step that is exactly the tail of a step splits it atomically (parts keep both halves); everything else must lie in free music (touching allowed, 0,01 s tolerance). `PUT …/start` and new `PUT …/end` move one border each; `DELETE` leaves a gap. Step writes lock the act row.
- An end on a song border is anchored in the earlier song (split, move, migration, final-track adoption — which clamps an end past the final file to its end), so removing the next song keeps the step.
- A step is on the timeline only when both ends are, the end lies after the start and it does not overlap an earlier step; otherwise its seconds are null (`placement`/`endPlacement` tell which end lost its music). Null seconds is the "ohne Musik" contract for the client.
- The current editor keeps today's feel on top of ends: a border drag moves a touching neighbour's end along, removing a step lets the touching previous step absorb it. The save plan sends removes → shrinks → splits → creates → grows.
- Üben's gap handling is player logic (UI under the test rules), so the studio tests cover the step/document/save-plan models, not the player.
- Nothing moves in a gap: the current formation/movement tools are off while the line is in a gap; an act without any step still places across the whole song. The migration starts the first step with the music (as the old tiling drew it).
- For phase 5: step ends cascade with their media item like starts, so song replacement re-anchors ends before any media row goes.

### Phase 5a — Music chain: one cut per song, split, no final file
Goal: songs are split in place; the final-file concept is gone. (Phase 5 was split on 2026-11-28 —
it outgrew the ~120k-token cap.)
- [x] Migration: multi-piece songs become one song per piece; one cut per song; an adopted final file becomes the act's one song; pending final files and alignment tables dropped
- [x] Song split endpoint (exactly at a moment; halves cannot be cropped into each other)
- [x] Final-track endpoints, service, DTOs and the club-app/studio final section removed; songs carry one cut on the wire and in the studio document
- [x] Tests: split, halves cannot overlap, step end kept in the first half, migration of multi-piece songs and adopted/pending final files

Decided while building (2026-11-28):
- `act_song.start_seconds` + nullable `end_seconds` (null = to the file end); several songs may share one file, their cuts never overlap (PUT refuses with 409); the unique index on the file goes.
- `POST acts/{id}/songs/{songId}/split {atSeconds}` (seconds in the song's file, ≥ 0,5 s on both sides, else 422) → `{songId}` of the second half, placed right after it with the same beat grid; anchors stay untouched. Song cut and split writes lock the act row.
- The adopted final file becomes the one song with its own beat grid (the songs' grids placed into it are not carried over); the replaced songs' rows go, their files stay because unmatched anchors still point at them. Never-adopted final files are deleted (files buried by the media trigger). The migration's down path merges split halves back into pieces.
- `FinalTrackMatching`/`FinalTrackAdoption` stay in Core until 5b reshapes them; the version kind `MusicAdopted` stays until 5b renames it.

### Phase 5b — Music chain: replace in place
Goal: songs are replaced in place (per-song offset for now; phase 6 goes per border).
- [x] Replacement: match endpoint (where the song lies in the new file + which neighbouring songs it also holds), apply endpoint (song or run of songs, merged into one; anchors rewritten per song; version kind *music replaced*, renaming `MusicAdopted` with its stored rows), one-level undo endpoint while nothing changed since
- [x] `FinalTrackMatching`/`FinalTrackAdoption` reshaped into song matching/replacement
- [x] Tests: replace one song, replace and merge neighbours, no match, undo, undo refused after a later change

Decided while building (2026-11-28):
- `GET acts/{id}/songs/{songId}/replacement?mediaItemId=` → the run of songs the new file holds around the song, in chain order, each with where it plays in the file (empty = "Passt zu keinem Song"); a neighbour joins only while it plays on its side of the run in the file, and one whose sound is not analysed yet ends the run. `POST …/replacement {mediaItemId, withSongIds}` (contiguous neighbours only, 422; the file may not be a song outside the run, 409) re-matches on the server before taking the act lock, re-checks the songs under it (409 if they changed) and returns the new song's id; `DELETE acts/{id}/songs/{newSongId}/replacement` undoes it.
- The new song takes the first replaced song's position and is cut from where the first replaced song starts to where the last one ends in the file. One replaced song carries a hand-set beat grid through its placement; a merged run takes the file's own grid.
- Anchors move with the replaced song that holds them (cut-away ones with the nearest song of their file at or before them). A step wholly outside the new file keeps its anchors ("ohne Musik"); the step running across the file's start or end is clamped onto it; keyframes move only when they lie in the file (0,05 s tolerance at both edges), otherwise they stay — never two anchors clamped onto one moment. A crossfade's overlap is closed by ending the earlier step where the next begins.
- Undo snapshot: one `act_music_replacement` row per act (jsonb before-state + SHA-256 fingerprint of songs, step anchors, placed video anchors and the choreography version right after), cascading with the new song; not in the change feed (it always rides with `act_song` writes). Undo restores the replaced songs with their old ids, the anchors and the old choreography as another *music replaced* version, so nothing from before either version can be merged onto or restored (conservative; revisit if trainers miss it). A choreography save racing replace/undo loses via the version token (409); video writes and first choreography saves still do not take the act lock (pre-existing, rare). Song reordering now takes the act lock.

### Phase 6 — Steps follow replaced music (helper 5)
Goal: on *Ersetzen* every border re-finds its music; unsure ones are flagged.
- [x] Core: per-border local matching over sound profiles with confidence; piecewise keyframe mapping between matched borders
- [x] Replacement applies per-border results, re-matches covered videos by their own sound, sets/clears `needs_check`
- [x] Studio read model + document expose `needs_check`; any edit of that border clears it
- [x] Tests: a shortened chorus moves only later borders of that section; low-confidence border flagged, not moved silently; keyframes follow

Decided while building (2026-11-28):
- Each border (and each replaced song's cut edges, so the new cut follows too) is matched with a sound window of 4 s either side, cut to the song: first within ±0,25 s of where the last found border of the song predicts it (the song's tempo carried on), then within ±30 s. A match counts at a correlation of 0,8; the wide search also needs a clear lead over any other spot ≥ 0,75 s away (distinctness 0,2). Found borders keep their order (≥ 0,1 s apart). Calibrated on the synthetic test songs: exact windows ≈ 1,0, beat-shifted ≤ 0,65, cut-away ≤ 0,75, hall recordings ≈ 0,55 (all flagged). Loop-heavy real music may flag more borders — the conservative side.
- An unfound border is placed by its found neighbours (linear between them, the song's tempo beyond the outermost); the song-level placement only when no border of the song was found. This replaces "keeps the song-level position" so an unsure border can never land out of order. Keyframes and videos without a sound match follow the same per-song map.
- Flags are per border: `needs_check` became `start_needs_check` + `end_needs_check` (a step's end is its own border since phase 4). A border moved onto the new file is flagged when its own sound did not confirm it (clamped borders included); only an editor's edit clears a flag — a later replacement that finds a guessed border by sound keeps it flagged; a crossfade-shortened end takes the next start's flag. The migration copies the old step flag onto both borders. Moving a border (`PUT …/start`, `…/end`, incl. the save plan's grows) clears it; a split gives the tail the old end's flag; undo restores the flags with the anchors (they are part of the undo snapshot and its fingerprint).
- Videos anchored in a replaced song are re-matched by their whole soundtrack against the new file (confidence ≥ 0,35, as when placing) before the act lock is taken; otherwise they follow the map. Border matching itself runs under the act lock (two short window searches per border, milliseconds), since it needs the locked steps.
- `@furria/studio`: `StudioStep`/`DocumentStep` carry `startNeedsCheck`/`endNeedsCheck`; the document clears them on the same edits as the server (moved start and touching end, split head, absorbed end) and the saved mirror does too.

### Phase 7 — A smarter "1" (helper 4)
Goal: count marks and step taps sit on the bar's real "1".
- [x] `BeatTracker` downbeat phase scoring with a confidence margin; `MediaAudioFacts` keeps the first "1"
- [x] One-off re-analysis job for act audio; songs with a hand-set beat keep it
- [x] Studio: count marks and tap snapping use the grid; tests for the scoring on synthetic accent patterns (backend) and snapping (studio)

Decided while building (2026-11-28):
- The "1" is the beat of the bar (4 beats) with clearly the most low-band energy — mean energy below 150 Hz over 120 ms after the beat, at least 40 % ahead of the next beat — provided it is at least averagely accented (onset strength) and every beat of the bar was heard at least eight times; otherwise the grid keeps the first sounding beat as before. Calibrated on synthetic songs: an accented "1" (bass + crash) leads by ≥ 0,5; kick on every beat, kick on 1 and 3 with a snare backbeat, and hall recordings stay ≤ 0,14 (one clustered-dropout outlier at 0,3). A combined accent × low score was tried and dropped: the snare backbeat let noise reach a 0,24 lead. Real music will often fall back — the conservative side, since a wrong "1" misleads every count. A song the tracker hears at half tempo falls back too (both "1"s of the double bar are alike).
- "Set by hand" means: the song's stored beat differs from its file's analysed one. The client sends the shown (resolved) beat back on every cut, so `PUT …/songs/{id}` now stores a beat or tempo equal to the analysed value as *none* (follows the analysis); a split tail and a replacement inherit that. Beat and tempo are judged separately.
- One-off re-analysis is owned by the worker, not a migration: CI ships the API and worker images separately and Watchtower updates them apart, so jobs queued by the API's migration could be used up by a worker still running the old tracker. `MediaAudioFacts` now carries `AnalysisVersion` (`SoundAnalysis.Version` = 2); on start the worker (`SoundReanalysis`) queues every `Ready` audio item with older or missing facts once (all audio is act audio), retrying every 30 s while the database is unreachable. Items stay `Ready` meanwhile, so songs keep playing. Migration `ActAudioFindsTheBarsOne` adds the column, stamps existing facts as version 1 and clears the songs' analysed copies (same rule, 1e-6).
- A job never takes a `Ready` item out of service: a refresh that fails its last attempt, finds no original or is abandoned is dropped and the item keeps its renditions and facts (`MarkFailedAsync` skips `Ready` items; abandoned jobs are now always deleted). Only refresh jobs meet `Ready` items — uploads, crops and `regenerate` set *processing* first.
- Accepted: an editor whose studio was loaded before their song's re-analysis finished sends the old analysed beat back with their next cut, and it is kept as set by hand — that song shows the old "1", as before this phase, until the "1" is set again. Closing that window needs a three-way beat in `PUT …/songs/{id}` (keep · set · follow the analysis); not worth it for a minutes-long window after a release.
- Studio: count marks and every tap path already snap to the marks built from the song's grid, so they follow the new "1" without code changes. Marks stay from the first "1" on: beats before it (≤ 3 at the start of a song) get none — extending the grid backwards would renumber the eights (a pickup would become "Achter 1"), and the automatic opening step covers them.

### Phase 8 — Trainer videos: filmed latest wins
Goal: per step the right video is chosen without clip editing.
- [x] `act_video.preferred_at` + endpoint "Für diese Schritte nehmen"; recording time from the media item (`CapturedAt`, else upload time) in the read model
- [x] Clip columns, clip and split endpoints, `act_part.main_video_id` removed; current video page loses clip/split UI
- [x] `@furria/studio`: `videoForStepOf` (latest of preferred/filmed among covering videos) used by Üben and the landing
- [x] Tests: winner rules incl. a later-filmed video beating an earlier preference; removal of clip data in migration

Decided while building (2026-11-28):
- `POST acts/{id}/videos/{videoId}/preference` (no body) stamps `preferred_at` with the server clock → 204. There is no "un-prefer": a video filmed later, or another preference, wins next. The studio read model carries `filmedAt` and `preferredAt`; `filmedAt` is the recording time capped at the upload time (a camera clock ahead must not beat a fresh preference), else the upload time.
- `videoForStepOf`: among playable videos (ready, on the music) covering at least half of the step, the latest of filmed/preferred wins; a tie goes to the later upload. The landing, Üben, the setup step list's poster and the takes list (a part's "Haupt" = wins one of its steps) all use it.
- The derived *outdated* flag (a newer upload covering an older one, `VideoCoverage`) is gone: older videos drop out per step, and still play where nothing newer covers the music. Üben shows one video per moment — the step's winner where it plays, else the latest video playing there, else the winner as a still — so the take switcher (`KkVideo.Take`) went too.
- Migration `TheLatestFilmedVideoWins` keeps one row per file (a placed one first, then the oldest) and deletes the other split pieces; clip columns, `ck_act_video_clip` and `act_part.main_video_id` go; `ix_act_video_media_item_id` becomes unique (a racing second add → 409), so removing a video always deletes its file (one statement, by cascade). Rollback is schema-only. A music-replacement undo whose snapshot names a deleted piece is refused by its fingerprint.
- Current screens: the video desk loses clip/split and "Hauptvideo für" and gains "Für diese Schritte nehmen" (locked while the video covers no step or already wins every step it covers); the editor's part sheet loses its main-video choice; the act card counts videos on the music instead of outdated ones.

### Phase 9 — Group hub: Probenraum rows, new dance, earlier seasons
Goal: the Probenraum is reached from the group hub; a group admin creates a dance in two sheets.
- [x] Group acts read model: dances of the relevant session + earlier seasons with own spot, step and video counts
- [x] Hub panel: Probenraum row(s) (Beta, info sheet), "Noch leer" + "Neu anlegen", "Weiteren Tanz anlegen", "Frühere Sessionen"
- [x] "Neu anlegen": sheet *Name* → sheet *Plätze verteilen* (tap order = spots, "Später") → empty editor; one create request with spots
- [x] `/groups/$groupId/acts`, the hub act tiles and `act-card` hub parts removed
- [x] Tests: create with spots (backend); read model counts and season split

Decided while building (2026-11-28):
- `GET groups/{groupId}/acts` became `GET groups/{groupId}/dances` → `{relevantSessionYear, current, earlier}`, each `{actId, name, sessionYear, archived, viewerSpot, stepCount, videoCount}`. Only dance acts with a session (a Probenraum exists only for dances); access unchanged. `current` = standing dances of the relevant or a later session (session, then creation order); `earlier` = everything else the viewer may see, newest session first — archived dances (any session) only for those who manage the group, marked *archiviert*, so they stay reachable for un-archiving. `stepCount` counts every step, `videoCount` the videos placed on the music.
- `POST acts` takes `spotHolderIds` (person ids in tap order → Platz 1…n, saved with the act in one write). Malformed lists (id ≤ 0, a person twice, > 60) → 400; a holder outside the act's group today, or any holder on an act without a group → 422 (shared message `SpotHolderRule`). The catalogue sends `[]`.
- Who may create from the hub is unchanged (group admins and planners — the server's act scope); "Später" creates the dance without spots. Both go straight to `acts/$actId/edit` (today's editor until phase 12).
- The Probenraum panel sits right below the group's description, above the training times, without a section title (its rows carry "Probenraum · 26/27"). Each current row and the "Noch leer" row have an info button; the info sheet's "Probenraum öffnen" appears when it was opened from a dance. Earlier rows open today's landing (read-only landing follows in phase 10).
- New `@furria/ui` kits: `KkRehearsalRooms` (panel rows, wave + spot mark, add row, label, earlier rows), `KkRehearsalGuide` (info sheet sketch, points, Beta note), `KkOrderPick` (tap-order list). The `act-card` hub band, tile and copy helpers that only the hub used are gone; the act-card details parts stay until phase 10.

### Phase 10a — Landing and Schritte
Goal: the new landing and the step list replace the score desk. (Phase 10 was split on 2026-11-28 —
three new screens, a stage-loop kit and the score/details removal exceed one session; 10a replaces the
score hub, 10b replaces the details pages.)
- [x] Landing (approved design): stage loop, Üben, training tile (date + own answer), next-performance tile (date + place), Schritte row, pencil for editors; read-only for ended sessions (season in the bar, no pencil, no training tile)
- [x] `acts/$actId/steps`: list by parts with gap rows, step sheet ("Ab hier üben"), one pencil for editors
- [x] Score landing (`act-hub/`, studio `score/`, `KkScore*`) removed
- [x] Help sheets for landing and Schritte
- [x] Permission *Tänze aller Gruppen bearbeiten* (`acts.edit_dances`): every group's dances — create, rename, archive, studio, co-editors — like its group admin (added 2026-11-29)

Decided while building (2026-11-28):
- `@furria/studio` `rehearsal/`: `rehearsalModelOf(studio, viewerId)` is the one dance model for landing and Schritte — timed steps in time order, each with its end formation (the Aufstellung *when it ends*), the viewer's own way from the previous end (or *Anfang*), eights (`stepEightsOf`, on the shared `countCellsOf` edge tolerance), part and the winning video (`videoForStepOf`); `entries` interleave part headings and gap rows (`danceGapsOf`: music ≥ 0.5 s without a step, before and between steps; the dance ends at its last step). Steps without music stay editor-only. `RehearsalFormation` draws a formation (thumb/card/full) with the own way.
- Landing: the stage loops through *Anfang* + every distinct step-end formation (3.2 s each, dots glide; pips up to 8, else "Aufstellung n/m"); tapping it practises from the step whose picture shows. The loop pauses under reduced motion until pressed and owns its timer so the page does not re-render. Üben shows "ab Schritt n" from the practice memory; without music editors get "Musik hinzufügen" (→ editor), members a dimmed "Musik fehlt". Training tile = date, time, own answer chip (owed gold "Antworten", yes green) → calendar entry; performance tile = evening title, date, "Nr. n" → event. Ended sessions: title "Name · 25/26", no pencil, no training tile. No meta line: the "Platz n" chip sits in the stage card's foot beside the loop toggle. The page fills the whole screen: on phones the stage card takes all height the controls leave, from the desktop breakpoint the stage sits left at full height with Üben, tiles and Schritte in a column on the right; the floor shows only the audience edge and the centre line. The page always shows every slot; missing data reads quietly in its own slot ("Noch keine Aufstellung", "Noch kein Platz", Üben "Noch keine Musik", tiles "Noch offen" with "Kein Termin" / "Nicht im Ablauf", or "Vorbei · Session beendet"; Schritte "Noch keine"), and empty slots are not tappable. The big hero name stays in the bar (dense UI).
- Schritte: `acts/$actId/steps` with the sheet as child route `steps/$stepId` (row link pushes, ‹ › replace, close goes back). Rows: end-formation thumb with own way, number, name, eights, gold "du läufst"; the last practised step is marked blue "Zuletzt". Sheet: number, name, part · eights · time, trainer video with the stage as 112 px inset (both layers stay mounted, a sibling swap button trades them), "Du läufst in diesem Schritt" / "Du bleibst auf deinem Platz", "Ab hier üben". Editors: one pencil (opens the editor at the open step); empty list → "Schritte anlegen".
- Removed: `features/act-hub/`, `ActPage`, `ActPageSearchSchema` (`stepId`/`sheet` search), studio `score/` (its timeline helpers moved to `timeline/timeline-facts.ts` + `timeline-step-copy.ts`; `timelineRowsOf` lost its unused marks argument), `KkScoreDesk/Facts/Manual/Readiness/Transport/You` (`KkScoreGlyph` moved into `KkTimeline` as `KkTimelineGlyph`), `act-card/use-training-answer`. The step-setup route file became `steps_.setup` so it does not nest under Schritte. New `@furria/ui` kits `KkRehearsalLanding`, `KkRehearsalSteps`, `KkRehearsalStep`; shared `internal/rehearsal-paint` + `rehearsal-link` (also used by `KkRehearsalRooms`); icon `pause`.
- Owed: browser check with a seeded studio (stage loop, rows, sheet) — the dev DB has no dance with steps (the personless admin now sees and edits every studio through `acts.edit_dances`); empty/no-studio states were checked at 420×740 and 390×664, light and dark.
- Ruled 2026-11-29 (Florian): every right a relationship gives must also exist as a permission, so the admin can do everything. New role key `acts.edit_dances` (*Tänze aller Gruppen bearbeiten*, rights group *Verein*) does with every group's dances what their group admin does. Studio gate: `StudioEditorship.EditsEveryDance` counts like leading the group (content, every studio write, granting/revoking co-editors). Act scope: `ActScope.Of(groupIds, everyGroupsDances)` with `Covers(ActPlace)` / `AllowsEditing(current, edited)` — a dance with a group is covered, so the holder creates (`POST acts`), renames (`PUT acts/{id}`, it must stay a dance in its group) and archives dances, sees them in `GET acts` and the archived ones in `groups/{id}/dances`; other kinds, group-less acts and wishes stay with planners and group admins. Client: the hub shows the Probenraum panel and *Neu anlegen* to holders; the rest follows the server's viewer flags. Planners without the key keep the act page without content; the personless admin holds every key.

### Phase 10b — Einstellungen
Goal: settings replace the details pages.
- [x] `acts/$actId/settings`: Name, Plätze (holders, "tauschen", "Darf bearbeiten"), Archivieren
- [x] Details routes/panes and `act-card` details removed
- [x] Help sheet for Einstellungen

Decided while building (2026-11-29):
- `PUT acts/{actId}/spots` `{holderIds: (int|null)[]}`: position i is Platz i+1, `null` an open spot; missing spots are added after the last, spots beyond the list are freed, never deleted (their ways stay). A person twice or > 60 entries → 400, a holder outside the group → 409; studio editors incl. co-editors; 204. One atomic write serves "tauschen" (the swapped list), "Neu verteilen" (tap order) and the new dance's "Später". All four spot writers now take the shared act lock (`ActStudioLock.LockStudioOfActAsync`, formerly `ActStepLock`, `FOR NO KEY UPDATE`).
- The studio read model carries `groupLeadIds` (current group admins, only for those who see the studio), so leads show "Gruppenleitung" with the pencil on and locked.
- Screen: a gear action on the landing for anyone with studio, settings or co-editor rights; others are sent to the landing. Name row → sheet "Tanz umbenennen" (`PUT acts/{id}`, act scope; read-only for co-editors and archived dances). "Plätze · n" + "Neu verteilen" (tap-order sheet shared with the new-dance flow as `SpotOrderRow`); rows: number, name, meta (Gruppenleitung / darf bearbeiten), pencil toggle (grant/revoke, only for those who may grant), "tauschen" → the picked row gets the blue edge bar and "Abbrechen", every other row "mit Emily"; the result notice offers "Rückgängig" (writes the previous list back). "Ohne Platz · n" lists members without a spot; without spots the spread action sits on that head. Archivieren is a quiet danger button without confirmation (restoring is right there); archived → "Archiviert." + "Wiederherstellen".
- `@furria/studio` `spotHoldersOf` / `swappedHoldersOf` (tested) hold the swap rule; the editor's "Wer steht hier" (phase 15) reuses them. New kit `KkRehearsalSettings` (Head/Title/HeadAction, Group, Field/FieldButton, Seat slot + SeatMark/SeatLabel/Edit/Swap, Archive/Restore); `rehearsalList` / `rehearsalEdgeBar` moved to the shared rehearsal paint (Steps uses them too); motion token `toggle`.
- Removed: the `details` routes and panes (`ActDetailsPage/Body`, `ActSettingsSide`, `ActCoEditorsSection/Row`, `use-act-details-page`, `use-act-co-editors`, `act-details.ts`), the whole `features/act-card` (`originSearchOf` moved to `acts-origin` with `ActOriginSearch`; `actCardOriginOf/LinkOf` → `landingOriginOf/LinkOf`), `StudioHistorySection` and `ChoreographyVersionsSection/Row` (the editor keeps both histories until phase 12's Verlauf), dead `studio-response.ts` and unused copy.
- Browser-checked at 420×740, light and dark, on a dev dance: empty state, Verteilen, tauschen, pencil, name sheet (test data removed afterwards).

### Phase 11 — Üben and practice resume on the server
Goal: the new Üben for everyone, resuming across devices.
- [x] `practice_position` table, PUT endpoint, value in the studio read model; `practice-memory` localStorage removed
- [x] Üben (approved design): fixed viewport, video with 112 px stage inset swapping on tap, "Schritt n / m" + count dots, timeline strip, dock, ⋯ sheet (mirror on by default; no part loops, no large-text layout, no Gruppentraining); gaps play through
- [x] Start tile "Üben" and landing resume use the server value
- [x] Old lesson/practice bodies removed; help sheet
- [x] Tests: resume write/read permissions (backend)

Decided while building (2026-11-29):
- `practice_position (person_id, act_id, step_id)`, key (person, act); cascades with the person, the act and the step (a deleted step starts Üben from the beginning again). `PUT acts/{actId}/practice-position {stepId}` → 204, one upsert that only inserts when the step belongs to the act (else 404). Anyone who sees the studio content (cast, group admins, *Tänze aller Gruppen bearbeiten*) and has a person (else 403 "Dieser Zugang gehört zu keiner Person."); archived and ended dances still take it — practising is not editing. The studio read model carries it as `viewer.practiceStepId`. Not in the change feed (declared unrelated): a write while practising must not make every studio viewer refetch. Absorbing a stray person moves the stray's positions to the keeper only when the keeper has none at all (per person, as for the other one-per-person references; practically unreachable, since a stray has no affiliation).
- Client: the studio cache is patched before the PUT, so the landing ("ab Schritt n"), Schritte ("Zuletzt") and Üben read one value without a refetch; Üben saves each new step it reaches while playing; "Ab hier üben" and the landing stage save the picked step, then open Üben. The Start tile opens Üben, which resumes from that value (no extra field on `acts/mine`). Personless logins practise without memory.
- The editor (still the old one until phase 12) opens at a step through its own search param `stepId` instead of the practice memory; editing no longer moves the practice position.
- Üben: `acts/$actId/practice` is a fullscreen screen (bar: back, dance name, ?, ⋯) with a new kit `KkRehearsalPractice` (Picture with fullscreen target, Layer/Swap shared with `KkRehearsalStep` via `internal/`, Corner, Line/Place/Gap/Counts, Strip, Dock/Tempo/Key/Play/Repeat, MenuRow). The picture keeps both layers mounted; the gold cue chip ("in 3") sits in its corner; Vollbild puts the picture zone in fullscreen with play and exit keys. Count dots show the current eight. The shared `StudioTimeline` strip is reused. Play stops at the end of the last step (the dance ends there) and starts over from there on the next press; Wiederholen loops the step only. A dance without music sends everyone to the landing. ⋯: Gespiegelt (on by default), Vollbild, Bearbeiten (editors). The take switcher ("Aufnahme") of the canvas is gone since phase 8.
- After review: the write gate short-circuits (`ActStudioGate.PractiserOfAsync`: own cast place, else group admin, else the dance permission) instead of the full editorship; the upsert locks the step (`FOR KEY SHARE OF step`), so a step deleted mid-write gives 404, not a foreign-key 500. Üben mounts only once the studio query is fresh for this visit, so a second device resumes from the server value, not from a cache older than the last practice; the save cancels an in-flight studio refetch before patching the cache. Each Üben part takes only what it reads (picture swap state lives in the picture), one play toggle (with the dance end) is handed out. Wiederholen keeps its visible name and shows its state by `aria-pressed`; dock chips are full tap targets. Not taken: a composite `(act_id, step_id)` foreign key (the service check suffices; revisit if write volume matters).
- Browser-checked at 420×740 and 390×664, light and dark, on dev dance 3 (*Marschtanz*, now seeded with one synthetic song, six steps with a gap and five spots, no formation yet): stage-only picture, play with count dots, 85 % tempo, Wiederholen, ⋯ sheet. The video inset and the cue chip were not seen (no trainer video, personless admin has no spot).
- Removed: `lesson/` (LessonBody, LessonEmpty, strip/rail/dock/picture, lesson copy), `ActStudioView`/`Head`/`Hero`/`LargeKeys`, `PracticeSteps`, `use-practice-steps`/`-segments`/`-gestures`/`-hints`/`-memory`, `practice-memory`, `studio-layout`, `use-studio-large-text`, club-app `use-large-text`/`large-text`, `ActPracticePage/Body` (the edit route has its own `ActEditPage`), `rehearsal-memory`; `@furria/ui` `KkPracticeView`, `KkStudioView`, `KkPracticeTransport`, `KkPracticeKeys`, `KkPracticeText`, `KkPracticeCount`, `KkPracticeScreen`, `KkKeyHelp`, `KkStudioEdit`; `KkLesson` keeps only Picture/Layer for the setup wizard until phase 13. `lesson-counts` moved to `rehearsal/practice-counts` with its tests.

### Phase 12a — Editor: shell, undo bar, Verlauf, songs in place (helper 2)
Goal: the new editor at `acts/$actId/edit` replaces the job editor and edits the songs it holds.
(Phase 12 was split on 2026-11-29 — the shell, the undo bar, every song flow and the first client of
the replacement endpoints exceed one session; 12a builds the editor and the in-place song tools, 12b
brings songs in and out.)
- [x] Shell: header (Gespeichert, ⋯ Verlauf/Einstellungen), picture zone, shared timeline with lanes and pill, dock, context tool row; opens at `stepId`
- [x] Undo bar on `edit-history` + inverse server actions, kept until the next action; editor confirmation dialogs removed
- [x] Songs in place: tap a song → Zuschneiden (Anfang/Ende hier, ±0,01/0,1 s nudges, steps losing their music named), Teilen; song list (music-lane icon, child route) for the order
- [x] Verlauf: one history (versions + Wiederherstellen) as a child route
- [x] Old editor wiring (`ActEditPage`, `ActStudioEditor`, versions section, visit history) removed; help sheet for the editor (songs)

Decided while building (2026-11-29):
- Screen: `acts/$actId/edit` → `RehearsalEditPage` (rehearsal-room feature), fullscreen, title *Bearbeiten* under the dance name, ‹ to the landing; non-editors and ended sessions are sent to the landing. Child routes without components — `edit/history` (Verlauf sheet), `edit/songs` (song list sheet), `edit/songs/$songId/crop` (Zuschneiden mode; a crop URL whose song is gone goes back to the editor). The screen carries a stable `sceneKey`, because the shell keys screens by path and would otherwise remount the editor (player, line, undo bar) on every child route. Closing a child route is a no-op once no child route is open, so a write finishing after the user already left cannot pop the editor.
- Zones top to bottom: picture (Üben's video/stage layers; overlay with the undo bar and the save chip — the one status region), the shared `StudioTimeline` (`track` density with ruler, pill = playhead tag, lanes Musik · Schritte · Video, parts and videos only when present), Üben's dock, the tool zone (caption + 56 px tiles). New kit `KkRehearsalEditor` (Root, Picture, Overlay, Undo, Saved, Tools, Caption, Close, Title, Fact, Row, Tile with `emphasis`, Crop, Clock, Note, Readout, Value, Nudges, Nudge, Edge, Sheet, List, Song, Version); Üben's picture frame and screen frame moved to shared paint (`rehearsalPicture`, `rehearsalScreen`). `KkTimeline.LaneKeys` takes one pressable lane: the music key opens the song list. Icons `split`, `history`, `moveUp`, `moveDown`.
- Under the line without a tapped song the caption names the step (number, name, eights) or the song with "noch ohne Schritt"; step tools follow in phase 13. Tapping a song in the music lane (centre-scrub tap target on the new `wave` lane) selects it (tap again or ✕ to deselect): Zuschneiden · Teilen (Teilen only with the line ≥ 0,5 s inside the song). Ersetzen and Entfernen follow in 12b.
- Song writes are direct server writes through `throughStudioEditor` (flush, write, reload), not document changes: the server re-derives every step from its file anchors, so steps follow a crop, split or reorder without a client-side remap. Each write offers its inverse in the undo bar — crop → previous cut, split → remove the second half and restore the first half's cut, order → previous order, Wiederherstellen → restore the previous current version. The bar also offers `editor.undo()` for the newest local edit-history record (used from phase 13 on). It stays until the next song action or Rückgängig; scrubbing and playing keep it.
- Zuschneiden puts the song's whole file on the timeline (`songCropOf`: one song cut 0…file length, its steps in file seconds, parts and videos left out); the cut-away ends are hatched gold, the picture zone shows the line's time, Anfang/Ende/Länge, the nudges (±0,01/0,1 s on the edge last set, middle chip switches it) and "Schritt 7 und 8 verlieren ihre Musik". Fertig writes once; ✕ discards the draft. Which steps lose their music mirrors the anchor rule (`croppedStepsOf`, `stepsLosingMusicOf`, tested): a start on a song border belongs to the later song, an end to the earlier one; a border outside the new cut (0,01 s tolerance) loses the step. The undo text compares lengths in milliseconds (gekürzt / verlängert / zugeschnitten).
- The line stays on the same music when the player is rebuilt (`useCarriedLine`: song + file moment, else the same file, else the clamped time), so crop mode opens and closes at the same spot and the line survives every song write.
- Song list: up/down keys per song (no drag), one order write per move. Verlauf lists the choreography versions with Wiederherstellen (no confirmation, undo bar instead); the session's visit history is not shown any more (it stays in `use-studio-screen` for the old music and setup pages until phases 13/16). Removed: `ActEditPage`/`ActEditBody`/`use-act-edit-page`, `ActStudioEditor`, `ActStudioBody`, `EditorVersionsSection`/`Row`, `use-editor-versions`, `use-choreography-versions`. The job editor (`jobs/`, `desk/`) is unreferenced from the app now and goes in phase 15 as planned.
- Browser-checked at 420×740 (light, dark) and 390×664 on dev dance 3: crop to step 6 → "Song 1 gekürzt · 1 Schritt ohne Musik" → Rückgängig, Teilen → "Song 1 geteilt" → Rückgängig, song list, Verlauf (empty), line kept across every write (test data restored). Not seen: Wiederherstellen with real versions (the dev dance has none) and the video lane (no trainer video).

### Phase 12b — Editor: songs in and out
Goal: songs are added, replaced and removed in the editor; the music page keeps only videos.
(Phase 12b was split on 2026-11-29 — the "ohne Musik" rows need the steps' file anchors in the read
model and an undoable delete of steps that have no place on the timeline; they move to 12c. 12b was
built in parallel to phase 13 on `feat/rfc-109-phase-12b` and merged after phase 13a.)
- [x] + Song (single → Anfang/Ende hier; several → appended), add between in the song list
- [x] Ersetzen ("Enthält auch … – mit ersetzen?", "Passt zu keinem Song" → "Als neuen Song anfügen"); immediate, undo bar through the replacement undo
- [x] Entfernen (song tools and song list); the undo bar brings the song back
- [x] Current music page reduced to its video part (songs live in the editor now); it goes in phase 16

Decided while building (2026-11-29):
- "+ Song" lives in the tool row when the line is at the end of the music (caption "Ende · m:ss") or there is no music yet ("Noch keine Musik", main tile), and in the song list (a "Song hier einfügen" row before each song, "Song hinzufügen" at the bottom). The timeline strip clips at the music's end, so there is no "+ Song" block inside the strip.
- Adding: the chosen files upload together (caption "Neuer Song · polka · 62 %", failures stay until ✕), then become songs in the chosen order; inserting before a song is one order write. One file opens Zuschneiden of the new song right away — while the file is still being prepared the tool row reads "Wird vorbereitet …" (✕ back to the music) and the editor polls developing media like the old studio. Undo removes the added songs.
- Ersetzen takes one file. After the upload the client polls `GET …/songs/{id}/replacement`, which now answers 200 `{ developing: true }` until the new file is analysed (409 stays for a failed file or one that is already another song). Only the song itself found → replaced at once; neighbours found → "Enthält auch Song 3 – mit ersetzen?" with *Mit ersetzen* / *Nur Song 2*; nothing found → "Passt zu keinem Song" + *Als neuen Song anfügen* (appends and opens Zuschneiden). The undo bar runs the replacement undo.
- Entfernen (song tools, song list) deletes the song at once; the undo bar ("Song 2 entfernt · 3 Schritte ohne Musik") brings it back with `songReturnOf` (`@furria/studio/song-return`, tested): the file again with its cut and beat at its old place — or, when another song still plays the file (split halves), the nearest such song is widened over the removed range, split there and both cuts restored, then the order. Steps and keyframes follow by their file anchors.
- Music page: `/acts/$actId/music` is gone; `/acts/$actId/videos` shows only the trainer videos (*Trainervideos*) until phase 16; the old setup wizard's music link opens the editor's song list. Removed: the song desk (`ActStudioMusicPanel`, `ActStudioSongDesk(Body)`, `ActStudioSongList`, `ActStudioSortedSongs`, `ActStudioSongSortRow`, `ActStudioWaveLayer`, `ActStudioCutLines`, `ActStudioCutEdgeLine`, `cut-desk`, `use-song-desk`, `use-cut-reach`, `use-act-studio-songs`), `StudioScreen.songs` and the old song remove/split mutations. New kit parts `KkRehearsalEditor.Insert` / `FilePick`, a remove key on `KkRehearsalEditor.Song`.

### Phase 12c — Editor: steps without music
Goal: steps whose music was removed or cut away show up in the editor and can be brought back or deleted.
- [x] Studio read model: every step carries its start and end anchor (file + moment)
- [x] "ohne Musik" chip (gold, dashed, count) in the step lane where the music was; tools Zurückholen (re-crop or re-add the music that holds them) · Einzeln … (one row per step: Zurückholen / Löschen) · Löschen
- [x] Löschen with the undo bar: the server keeps a one-level undo of the deleted steps (like the replacement undo)
- [x] Tests: Zurückholen plans (studio); deleting and restoring steps without music (backend)

Decided while building (2026-11-29):
- Read model: `StudioStepDto` gains `startAnchor` / `endAnchor` (`{ sourceMediaItemId, seconds }`) for every step. On the client they are nullable, because the projected studio also holds steps made at the line that the server has not stored yet; steps without a place always carry them.
- `POST acts/{id}/step-removals {stepIds}` → `{ removalId }` deletes the named steps (all or 404), shrinks or drops the parts that ended on them (`ActParts.WithoutSteps`, set-based; shared `ActPartShrinking`) and keeps one undo per act in `act_step_removal` (jsonb snapshot of the step rows and touched parts + SHA-256 fingerprint of the act's steps and parts, not in the change feed; a later removal replaces it). `DELETE acts/{id}/step-removals/{removalId}` restores steps and parts under their old ids — 404 when that removal is no longer the kept one (so one editor's undo never brings back another editor's removal), 409 when steps or parts changed since or a file is gone. Part writes now take the act's studio lock too, so the fingerprint cannot race them. Accepted: members' practice resume points on removed steps are not restored by the undo (resume falls back to the start). Steps on the timeline keep their own delete (document `stepDelete` + local undo); the endpoint takes any of the act's steps. `ActStep.Borders()`/`AnchorTo` and `ActPart.Snapshot()` replace copies in the replacement service.
- Zurückholen plans live in `@furria/studio/step-return` (tested): only borders whose music is gone count (a border is held when a song of its file plays that moment, borders inclusive). A step within one file needs its range, a step across two files only its own border in each. A file still in the music widens the part of it that plays the step's other border, else the nearest part (ties: a range or end goes to the earlier part, a start to the later), just far enough — never across another part of the same file. A file no longer in the music comes back as a song cut to the hull of what its steps need (at least 0,5 s), placed right after the song a crossing step starts in, else right before the song it ends in, else at the end; added songs get the analysed beat. Steps whose borders all still have music (order or overlap) get no plan — only Einzeln/Löschen.
- Chips: one per place where the music was (the widened song's start/end, the slot of a re-added song, else the step's located border), drawn 96 px wide in the step lane on top of the blocks (`KkTimeline.Loose` via `TimelineLoose` in `steps.note`), clamped inside the music; tapped through a centre target in the steps lane (`loose:` keys) like songs on the wave lane; selecting a chip unselects the song and back. Selection follows the steps (not the place), so Einzeln stays open while single steps leave the chip.
- Tools: caption „3 Schritte ohne Musik“ + named steps, Zurückholen (main; off without a plan) · Einzeln … (bottom drawer `KkRehearsalEditor.Loose` rows: name or „Ohne Namen“, length when within one file, Zurückholen / Löschen) · Löschen. Undo bar: „3 Schritte zurückgeholt“ → removes re-added songs and restores the widened cuts; „3 Schritte gelöscht“ → `DELETE …/step-removals/{removalId}`. Loose-step writes share the song writes' mutation scope (serial) and lock each other's tools; removals declare `actSteps`. Glossary: steps without music are never deleted by the app, only by an editor. Help sheet gained „Schritte ohne Musik“. No chips while the music is empty (nothing to place them on).
- Browser-checked at 420×740 (light) and 390×664 (dark) on dev dance 3 with its song cropped to 0:35 (steps 22, 5, 6 without music): chip at the music's end, tools, Einzeln in file order, Zurückholen (song widened back to 0:53) + Rückgängig, Löschen + Rückgängig (same step ids back). Test data restored.

### Phase 13a — Editor: steps at the line (helper 3)
Goal: steps are made and changed at the line.
(Phase 13 was split on 2026-11-29 — the tap flow, the step tools, the border checks and the wizard
removal fill one session; 13a builds those, 13b adds Tauschen and parts.)
- [x] "Schritt beginnt hier" → playing tap flow "Schritt endet hier" (auto-stops at the next existing step), Früher/Später, Fertig
- [x] Tap feedback: blue border flash, "Schritt n · auf k" on the line, soft click via the mix player
- [x] Step tools: Teilen, ◀ Ende ▶, Name, Zusammenlegen, Löschen
- [x] `needs_check` borders gold with "Passt" / Früher-Später; setup wizard route and `ST/setup` (except reused pieces) removed
- [x] Help sheet for the editor (steps)

Decided while building (2026-11-29):
- Document (`@furria/studio`): new changes `stepsAdd` (several steps in free music, all or nothing, touching allowed), `stepEnd` (moves an end; a touching next start moves along, like `stepMove` does for starts), `stepSplit` (only the named step, strictly inside), `stepMerge` (with the next step in time order, across a gap too; keeps the first name unless it is empty; the merged end counts as checked, since the save sends it as a move), `stepCheck` ("Passt": clears the border's flag and the touching neighbour's flag on the same border) and `stepDelete` (leaves music without a step, like the server's DELETE). The old `stepMark`/`stepRemove` (tiling, absorbing) stay for the job editor and go with it in phase 15. A flag cleared without a move is saved as a same-spot `PUT …/start` / `…/end` (the server re-anchors at the same moment and clears the flag) — no backend change. `StudioEditor.change` reports whether the change applied.
- Rules for steps made at the line live in `@furria/studio/line-steps` (tested): free music at the line, a draft of taps (start snapped to the nearest count inside the free music, each tap snapped to the nearest count at least 0,25 s after the last border, closing at the next existing step or the end of the music), nudges by one count (±0,1 s without counts), the split point (the line at least 0,25 s inside, snapped to a count) and the ranges an end or start may move in.
- Tap flow: child route `edit/steps/new` (like crop); the start is the line at the press (kept in the editor's routes, so the route change does not drift it), playback starts. The draft stays local; each tap draws a new step, the open step is a dashed block clipped at the line (`Timeline.OpenStep`), the new border flashes blue (`Timeline.Flash`), the pill reads "Schritt n · auf k" for 1,2 s and a soft click plays (`MixPlayer.click`). Reaching the next step (or the music's end) closes the open step there, pauses and locks "Schritt endet hier"; ◀ Ende ▶ moves the last tapped border by one count; Fertig writes all finished steps as one `stepsAdd` with the undo bar ("3 Schritte angelegt"), the open step is dropped; ✕ or back discards. Existing step numbers stay as they are until Fertig.
- Step tools (line in a step): Teilen · ◀ Ende ▶ · ⋯ (`KkRehearsalEditor.More`, pauses playback so the menu acts on the shown step). A flagged border shows a gold "Anfang/Ende prüfen", gold dashed edges on the timeline block (editor only) and Passt · ◀ Anfang/Ende ▶ · ⋯ (start first). ⋯ menu: Name (value shown; sheet with a text field, ≤ 80 characters), "Mit Schritt n zusammenlegen", Löschen (red). Every step action names itself in the undo bar (`edits.change(change, text, fact?)`, only when the change applied); the undo bar's text now wraps instead of being cut at 390 px. Aufstellung joins the row in phase 14. A start after a gap is only moved through its check (Passt/◀ ▶) or by re-tapping — not designed otherwise.
- Kit: `KkRehearsalEditor.Go` (wide main action), `.More` (menu key), `.Shift` (◀ text ▶ with move objects), `.Fact` tones (gold, blue); `KkRehearsalPractice.MenuRow` value + danger tone; `KkTimeline.OpenStep`/`.Flash`, step blocks with check edges; `StudioTimeline` `playheadTag` carries the pill's name; icons `merge`, `stepStart`.
- Removed: the step-setup route, page, port and route hooks, `ACT_STEP_SETUP_PATH`, `StudioScreen.openStepSetup`, 36 studio `setup/` modules (wizard stages, borders, names, video match, transport, timeline view) and `setup-stages`, the dead wizard copy, the job step list's setup block and `KkLesson`. The step list pieces the job editor still uses stay until phase 15.
- Browser-checked at 420×740 (light) and 390×664 (light, dark) on dev dance 3 with a flagged border: Passt (both flags cleared on the server), menu, rename, Teilen + Rückgängig, Zusammenlegen + Rückgängig, tap flow in the gap with flash/tag, auto-stop at the next step, Fertig (three steps saved, snapped to counts, the last ending at the next step). Test data restored. Accepted: undoing a merge or delete after it was saved brings the step back under a new server id (keyframes are time-anchored, nothing else references it).

### Phase 13b — Editor: Tauschen and parts
> **Later (2026-12-01, [RFC 0016](0016-no-parts-in-v1.md), [ADR-0049](../adr/0049-a-dance-has-no-parts-in-v1.md)):**
> parts are gone completely — no part rows in the step menu, no part band, no part headings, no
> part loop, no `act_part`. Where this RFC mentions parts, read it as history.

Goal: step contents are swapped and parts are made at the line.
- [x] Tauschen mode ("3 Gruß ↔ 7 Spagatreihe"): name and formation of two steps swap, the music stays
- [x] Parts: "Teil beginnt hier" (splits a part), part name, part end, dissolve
- [x] Help sheet for the editor (Tauschen, parts)

Decided while building (2026-11-29):
- Document (`@furria/studio`, tested): `stepSwap` swaps the names and carries the keyframes of each step's (start, end] — its way and its Aufstellung — into the other step, scaled to its length and re-anchored by the end-anchor rule (an end on a song border stays on the song it ends). Borders, border flags, parts, videos and practice positions stay with the music. A swap is refused whole when a step lies beyond the music or a carried keyframe finds no song. `partStart` splits the part the step lies in, otherwise the new part runs to the step before the next part or to the last step; it needs a name (the server refuses empty part names). `partEnd` shortens the part the step lies in, or stretches the nearest part before it over steps without a part. No new save writes: names, parts and tracks are diffed as before. `placeCuts` is shared (generic) for the document's song cuts; `timelineSecondsOf`, `anchorAt` and `endAnchorAt` take any `MusicCut`.
- Tauschen: step menu row (only with two or more steps) → child route `edit/steps/$stepId/swap` (a local id of a step made in this visit is allowed in the path; a step that is gone sends back to the editor). The picked step is outlined in the step lane, the line picks the other; caption "3 Gruß ↔ 7 Spagatreihe", before that "Schritt 1 ↔ …" with "Mit welchem Schritt?"; *Tauschen* writes one change (undo bar "Getauscht · Schritt 1 und 3") and returns to the editor, ✕ cancels. Two unnamed steps without formation change nothing, so no undo bar shows.
- Parts live in the step menu: *Teil beginnt hier* (sheet "Neuer Teil ab Schritt n", name required, *Anlegen*), *Teil endet hier* (value: the part it applies to), *Name des Teils*, *Teil auflösen* (steps stay). One name sheet serves steps and parts (`use-naming`); part actions in `use-step-parts` are null when they do not apply. Undo texts: "Neuer Teil ab Schritt n · „Name“", "Teil endet bei Schritt n", "Teil umbenannt", "Teil aufgelöst". Icons `swap`, `partStart`, `partEnd`.
- The editor's route commands (`openTaps`, `openSwap`) come from the editor context instead of being handed through four components.
- Browser-checked at 420×740 (light) and 390×664 (light, dark) on dev dance 3: rename, Tauschen + Rückgängig, part start, split, end, stretch over a part-less step, rename, dissolve; no console errors; test data restored (no parts, unnamed steps). Not seen: swapped formations (dance 3 has none; covered by tests). Not taken from review: one mode union for the editor zones, a shared layout for the tap and swap modes, and the strip's per-mode props (13a patterns; revisit with the tablet layout in phase 17).

### Phase 14 — Editor: Aufstellung (helper 1)
Goal: formations are set per step end with presets that never cross.
- [x] Picture rail (Anfang, Schritt 1…n), stage editing, selection (long press, chip, Alle wählen), Übernehmen
- [x] Presets Linie · Kreis · Block · Reihe quer · Reihe tief + Spiegeln with **Kürzeste Wege** (`shortestAssignmentOf`, Hungarian) and one undo
- [x] Tests: optimal assignment (no crossings for line/circle cases, optimality against brute force for small n)

Decided while building (2026-11-29):
- Screen: "Aufstellung" joins the step tools (Teilen · Aufstellung · ◀ Ende ▶ · ⋯) and opens the child route `edit/steps/$stepId/formation`; *Anfang* is `edit/opening`. Switching pictures in the rail replaces the route and moves the line to the picture's step start; a mode opened by URL moves the line there too. A step without music sends back to the editor. The selection survives switching pictures (select once, step through).
- Where a picture goes (`@furria/studio/step-pictures`, tested): a step's picture is its keyframe at the step end, *Anfang* the keyframe at the first step's start (music before it holds it). Placing a picture pins the step start with the pose there, drops the keyframes inside the step (the way becomes straight, bend cleared — phase 15 draws ways) and carries the hold forward: keyframes in gaps and in later steps that do not move (every keyframe in the step equals the pose at its start; a track's first keyframe always counts as the step's own) take the new place, and a pin at the start of the next step with its own picture keeps that way inside its step. A spot without keyframes stands at its place from the start. New end keyframes ease in and out. `pictureTracksOf` anchors the result; a keyframe at a step end is anchored in the song the step ends in (`anchoredTrackOf` gained `stepEnds`).
- Kürzeste Wege: `shortestAssignmentOf` (Hungarian, O(n³), minimal sum of straight way lengths, so no two ways cross). `shapedFormationOf`: Linie/Kreis/Block use the old preset points for the selected spots or all (unplaced spots too), Reihe quer/tief align and spread the placed ones; ways are measured from where they start (the step start; for *Anfang* the picture itself), unplaced spots take the places left over in spot order. Spiegeln mirrors every spot onto its own other side (no reassignment). `shapeFitsOf`: rows need two placed spots, Spiegeln one.
- Picture zone: only the editable stage (dancers' view as in Üben, names, grid and snap lines, grey ways with an echo where they start; the picture stays still while playing). Tap selects one spot or clears, long press adds or removes, dragging moves the selection (the draft stays inside the stage component, one `tracks` change on release, place readout). The selection chip (`KkSelectionChip`, names up to three, else "n Plätze gewählt") sits in the tool caption instead of on the stage — on the stage it squeezed the undo bar; otherwise the caption reads "4 von 6 Plätzen". Tool row: Formen (sheet with six tiles, applies and closes) · Übernehmen (sheet with the rail, the previous picture marked, a tap copies the selected or all spots and closes) · Alle wählen. The rail of stills sits between caption and row; the current one scrolls into view. This mode uses Üben's compact timeline (no tag) so the stage keeps ~200 px at 390×664. Undo bar: the action ("Linie gestellt", "3 Plätze verschoben", "Von Schritt 2 übernommen") with the picture as fact.
- Selected dots on the stage ring blue now (current = blue; was the brand red). Kit: `KkRehearsalEditor.Rail`, `.Still`; icons `formation`, `shapes`, `shapeLine`, `shapeCircle`, `shapeBlock`, `rowAcross`, `rowDeep`, `mirror`, `selectAll`. `stage-names` and `use-box-size` moved from `jobs/` to `stage/` so they outlive the job editor (phase 15).
- Browser-checked at 390×664 (light) and 420×740 (dark) on dev dance 3 (6 spots, no choreography before): Linie on step 2, Block for *Anfang* (step 1 holds it, step 2 walks from the block into the line without crossings, steps 3–4 hold the line), drag, long-press selection, Reihe quer of three, Übernehmen vom Anfang + Rückgängig, back to the editor; saves reached the server; no console errors; test data restored. Not taken from review: one selector per editor mode instead of the chained mode consts in the body (phase 17, as noted in 13b).

### Phase 15 — Editor: ways and spot holders
Goal: movement and holders are edited in the editor.
- [x] Ways drawn with the finger (hold a dot, draw while the step plays slowed; drag a point bends it), always soft
- [x] "Wer steht hier": holder list with "tauschen"; facing compass
- [x] Old job editor (`jobs/`, `desk/`, `KkEditor*`) removed

Decided while building (2026-11-29):
- Screen: the Aufstellung row is Formen · Übernehmen · Weg · ⋯ (as in the canvas); ⋯ holds Alle wählen, Blick and Wer steht hier. *Weg* (not for *Anfang*, needs a placed spot) opens the child route `edit/steps/$stepId/way`; the formation mode stays mounted, so the selection carries over, and ✕ returns to the Aufstellung. Its sheets mount only in the Aufstellung.
- Drawing: the line rests at the step start and the stage plays live. Holding or dragging a dot starts the step from its start at 50 % (loop off; rate and loop are restored afterwards) and the dot follows the finger relative to where it was pressed; the samples (time, unsnapped place, near-duplicates thinned) become the way. Letting go, the step end or playback stopping ends the stroke; the line goes back to the step start and the spot stays selected so its handles show. Undo bar "Weg von Lena gezeichnet". Drawing needs loaded music; leaving the mode mid-stroke cancels and restores the player.
- Soft ways (`@furria/studio/step-ways`, tested): `drawnTrackOf` fits the stroke time-aware into quadratic pieces (bend = the drawn point at the piece's middle time; split at the worst sample while any sample misses its moment by > 0,15 m; straight under the shared 0,125 m threshold). Rests ≤ 0,05 m become exact holds; a piece eases in where it starts from rest and out where it stops (easeInOut for both, linear in a flowing middle). The arrival snaps to the 0,25 m grid and is the step's new end place, carried into later held steps as a placed picture (`pictureTrackOf`); a finger lifted early lets the dancer arrive and stand; inner keys turn the facing gradually towards the end facing. Strokes that never move, or on *Anfang*, change nothing.
- Bending: with one spot selected, every moving piece of its way in the step shows a blue handle at its bend point (the chord middle when straight); dragging bends that piece (`bentMoveOf`, near the middle stays straight), undo "Weg gebogen". *Weg gerade* (selected or all placed spots) drops the inner keys and the bend with a soft end (`straightTrackOf`); off while every way in scope is straight. Moving or shaping an end place in the Aufstellung still straightens the way (phase 14 rule).
- Ways on the stage are now sampled per keyframe piece (8 points each) instead of 12 points across the step, so short strokes keep their shape in the Aufstellung too. The picked or drawn way is blue (`KkStageInk` line kind `picked`, handles blue), others stay grey; red stays for errors.
- Blick: ⋯ › Blick (value: the scope's common facing, *verschieden* or *frei*) opens a sheet with the existing `KkCompass` (eight directions in the dancers' view + frei) for the selected or all placed spots. `facedTrackOf` sets the facing at the picture (pinned when missing), turns drawn inner keys gradually and carries it through later steps that do not turn on their own (hold rule by facing: `holdEndOf(kind)`), pinning where the next own turn starts; *Anfang* also faces the music before the first step. Undo bar "Blick nach rechts". `step-pictures` hold carrying is generalised for this (`holdsChangedOf`, `pinnedAtOf`, `anchoredTracksOf`); placing pictures is unchanged.
- Wer steht hier: ⋯ row with exactly one spot selected (value: holder's first name or *frei*) → sheet "Wer steht auf Platz 7?" built from Einstellungen' seat rows: the holder "steht hier", every other group member with their spot number and *tauschen* (`swappedHoldersOf`; a member without a spot takes it and the holder becomes spotless), *Frei lassen* in the head. One `PUT acts/{id}/spots` through the studio editor (flush, write, reload); the undo bar ("Lena steht auf Platz 1") writes the previous list back. The group's members come with the editor source (`act.cast`). Glossary: Edit page gains the drawn way and Blick.
- Removed (~190 files): studio `jobs/`, `desk/` (except `desk-copy`, still used), the `setup/` leftovers, the job hooks in `editor/` (`use-act-studio-stage/-movement/-routes/-wave`, `use-track-commit`, `use-studio-stage-work`, setup chips), `screen/` step cards and step desk, `models/step-cards`, `studio-setup`, `studio-stage-dots`, `copy/setup-copy`, dead `studio-steps` helpers with their test; `@furria/ui` `KkEditorDesk/Head/Stage/ToolBar`, `KkJobPanel`, `KkJobSwitch`, `KkLane{Focus,Cards,Checklist,Progress}`, `KkEightsReel`, `KkPracticeSteps`, `KkStage{Tools,Float,Head,Hint}`, `KkStudioStepList`, `KkMenuItem`, `KkClockReadout`, `KkShell/use-bar-fold`. Document: the `stepMark`/`stepRemove` changes and the edit helpers `mark`/`addPart`/`addSpot` go; their tests moved onto `stepSplit`/`stepsAdd`/`stepDelete`. Left for phase 18: the document's spot changes (`spotAdd/Remove/Assign` — nothing creates them since spots are written directly), `partAdd`, and the unreferenced kits that predate this phase (`KkSetup*`, `KkStepNames`, `KkFacet*`, …).
- Browser-checked at 420×740 (light) and 390×664 (dark) on dev dance 3 (Linie at step 2 and Kreis at step 3 as setup): ⋯ menu, Blick nach hinten, Weg mode, a stroke at 50 % with "zeichnet", handles, bend, Weg gerade, Wer steht hier + tauschen + Rückgängig; no console errors; test data restored (no choreography, holders as before). Not taken from review: carrying bend and easing into a facing pin that splits a move (rare since phase 14 pins step starts), a keyboard alternative for drawing (stage editing stays pointer-only), and the shared stage frame for both stage components (phase 17 with the tablet layout).

### Phase 16a — Editor: videos in, checked and out
Goal: training videos are added, placed, checked and deleted inside the editor.
(Phase 16 was split on 2026-11-29 — the unsure flag, an undoable server-side removal, upload,
auto-placing, the video tools and the check mode fill one session; 16b brings the video list for
unplaced videos, the picture following the chosen video and the old page's removal.)
- [x] Backend: `act_video.needs_check` (alignment below 0,45 confidence sets it, placing by hand clears it, in the studio read model and the alignment answer); `POST acts/{id}/video-removals` / `DELETE …/{removalId}` with a one-level undo per act
- [x] Upload from the editor (⋯ › Video hinzufügen, several files); progress chip; placed by sound → undo bar "Video liegt bei Schritt 3–5" (gold "Stelle unsicher") or "Musik im Video nicht gefunden", each with *Prüfen*
- [x] Tap a video in the video lane → Prüfen · Bevorzugen · Löschen (undo bar brings it back)
- [x] Prüfen mode (child route): video big, ±0,01/0,1 nudges, Ab hier, Von vorn, Videoton, Passt
- [x] Tests: unsure rule, removal and undo (backend); flag-only check saves the start, `canPreferOf`, `boundedVideoStartOf` (studio)

Decided while building (2026-11-29):
- Unsure = sound confidence below 0,45 (`VideoMatching.NeedsCheck`; a match is accepted from 0,35; a synthetic hall recording scores ≈0,53, different songs < 0,3). `PUT …/start` always counts as checked. Not taken: flagging videos moved by the song-level offset in a music replacement (they keep their flag as it was) — revisit if trainers report drift.
- Removal: `act_video_removal` keeps the removed row's fields (one per act, unique) and holds its media file; the next removal of the act deletes the earlier file (cascade drops the earlier undo). Undo restores under the old id (placement dropped when its music file is gone), refuses when the file became a video again or the act is at its video limit, 404 when that removal is no longer the kept one. The old `DELETE acts/{id}/videos/{videoId}` stays until 16b removes its last caller (the old video page).
- Upload: fullscreen screens allow one header action, so *Video hinzufügen* is the first row of the editor's ⋯ menu; the file input lives on the page so the click stays in the user gesture. Uploads run in the background (chip next to *Gespeichert*, a failed one stays until tapped); the editor aligns every ready, unplaced video once per music version (as the old page did) and announces only this visit's uploads. The undo bar gained a second action kind (`check`, eye icon) for these announcements; they replace the current bar like any new action.
- Tools: tapping a video block selects it (centre targets on the video lane, like songs and loose chips; selecting one unselects the others). Caption: video name or "Video 29.11." (filmed date), the steps it covers ("Schritt 3–5", ≥ half of a step, `videoCoversStep`), gold "Stelle unsicher". *Prüfen* is always offered (main when unsure) and moves the line to the video's start. *Bevorzugen* (the RFC's "Für diese Schritte nehmen", shortened to fit 390 px) is locked while the video already wins every step it covers (`canPreferOf`) and has no undo bar — preferring the other video reverses it. *Löschen* has no confirmation; the undo bar ("Video gelöscht") restores it.
- Prüfen: child route `edit/videos/$videoId/check` (a missing, unready or music-less video goes back to the editor). The checked video fills the picture, slaved to the player at the draft start; the strip shows the draft. The draft starts at the video's place, else at the line, and is kept to the millisecond (`boundedVideoStartOf`) so ±0,01 works and an unchanged *Passt* is not a move. *Videoton* unmutes the video (`KkVideo.Picture` `sound`), so an offset is heard as an echo. *Passt* writes one `videoStart` document change ("Video geprüft" / "Video verschoben", local undo); the document carries `needsCheck`, and a flag cleared without a move saves a same-spot start (like step borders). Accepted: undoing a flag-only *Passt* does not re-flag the video on the server.
- Kit: `KkRehearsalEditor.Upload` (status chip), `Undo` `actionIcon`; icons `video`, `videoAdd`, `sound`, `replay`. Glossary: Trainer video gains the unsure place, *Prüfen*, *Bevorzugen* and the undoable delete. Help sheet: "Trainervideos", "Video prüfen".
- Browser-checked at 420×740 (light) and 390×664 (dark) on dev dance 3 with a video made from its song (20 s in, 1,5 s silence before): upload → "Video liegt bei Schritt 3–5" → Prüfen (Videoton, +0,1) → Passt (saved 18,6 s); tap → tools → Löschen → Rückgängig (same video back); Prüfen → ✕. No console errors; test video removed afterwards. Not taken from review: per-file adding of several uploads (`useSongFiles` waits for all, as for songs), feedback for alignment failures other than "not found", and announcing re-aligned videos after a music change.

### Phase 16b — Editor: video list and the old page out
Goal: every video, placed or not, is reachable in the editor; the old video page goes.
- [x] Video list (video lane key, child route): placed videos with their steps, unplaced ones (not found, cut away, music missing) with Prüfen at the line and Löschen, running uploads, "Video hinzufügen"
- [x] Picture zone follows the chosen video (inset, swap on tap)
- [x] Old music/videos page (`ActMusicPage`, `screen/` music view, `use-studio-screen` and what only it uses), its route and `DELETE acts/{id}/videos/{videoId}` removed

Decided while building (2026-11-29):
- Video list: child route `edit/videos` (bottom sheet, like the song list); the check route moved to `edit/videos_/$videoId/check` (same URL) so it is not nested under the list. The video lane key opens it (lane keys take several lane actions now: `KkTimeline.LaneKeys` `actions`, `StudioTimeline` `songList` + `videoList`, `TimelineSongList` → `TimelineLaneList`). The video lane shows whenever the act has a video or an upload runs, even with nothing placed, so unplaced videos stay reachable; with no video at all it stays hidden (⋯ › *Video hinzufügen*).
- Rows (`KkRehearsalEditor.Video`): placed videos first by start ("Schritt 3–5", gold "· Stelle unsicher"); tapping one selects it, moves the line to its start and closes the list. Unplaced ones after them with their state (`videoPlaceStateOf`: *Wird vorbereitet …*, *Wird angelegt …* quiet; *Musik im Video nicht gefunden*, *Musik dazu weggeschnitten*, *Song dazu entfernt*, *Noch keine Musik*, *Ließ sich nicht vorbereiten* gold) and *Prüfen* (opens the check at the line; locked without music or while not ready) and *Löschen* (no confirmation, undo bar). Running uploads are one line under the list (as in the song list); *Video hinzufügen* is the last row. Placed rows carry no *Löschen* — their tools are one tap away. Deleting shares `useVideoRemoval` with the video tools.
- Picture: a selected, playable video fills the picture (`useEditPicture`, slaved to the player; outside its span it holds its first/last frame), the stage goes to the inset, *swap* as in Üben; unselected, the line's winner shows as before. Taps, Tauschen and the check keep their own pictures.
- Removed (82 files): the `/acts/$actId/videos` route, `ActMusicPage`/`ActMusicBody`/`ActStudioPageGate`, `use-studio-screen`, `use-studio-music-route`, `use-act-studio-page`, `use-video-auto-align`, `use-visit-history`, `act-upload-port`, act-studio `api.ts` and `requestVideoRemoval`; studio `screen/` (music view, take list, video desk/panel/layer/film, transport, uploads), `use-act-studio-takes/-edits/-mode`, `studio-mode`, `studio-work-screen`, `studio-uploads`, `visit-history`, `use-sheet-target`, `history-turn`, `studio-key-actions`, `wave-readout`, `ActStudioWaveReadout`, `StudioSaveButton`, `desk-copy`, `step-cards-copy`, `studio-mode-copy`; `@furria/ui` `KkLanePhone/Bar/Button/Desk/Inspector/Wide`, `KkStudioDesk`, `KkStudioList`; `ACT_VIDEOS_PATH`. `StudioSongSplit` moved to `studio-music` as `SongSplitInput`. Backend: `DeleteActVideoById` with its test and `ActVideoService.RemoveAsync`. `EndpointGateTests` now lists the in-handler-gated `step-removals`/`video-removals` routes (missing since 12c/16a).
- Browser-checked at 420×740 (light) and 390×664 (dark) on dev dance 3 with two uploads (one cut from its song, one with a plain tone): list with a placed and a not-found video, tap → line at 0:18, tools, picture follows + swap, *Prüfen* of the not-found video at the line, *Prüfen abbrechen* back to the list, *Löschen* → *Rückgängig* restores it; dark list shows *Wird angelegt …* while it re-aligns. No console errors besides the expected 422 of the not-found alignment; test videos removed afterwards.
- From review: showing a video from the list now drops a selected song or loose-step chip like a tap in the strip does (`editorPicksOf`, one selection at a time); pressable lane keys use their action label as tooltip. Not taken: sharing the upload-progress maths of the song and video chips, a shared row paint for the editor's list rows, and resetting *swap* when the picture changes source (Üben keeps it too).

### Phase 17 — Editor on the tablet
Goal: landscape tablets get the two-thirds/one-third layout.
- [x] Left: big stage (video swaps in), wider timeline, transport with time readout; right: panel with video, context caption and every tool inline (step menu, formation tools, crop values)
- [x] Portrait keeps the phone frame; checked at 1180×820 and 820×1180

Decided while building (2026-11-29):
- When: `useIsWideLandscape` (`@furria/ui`) — at least 1000 px wide and landscape, so a phone on its side (≤ 932 px) and a portrait tablet keep the phone frame and a desktop window gets the tablet layout. Width only, no height rule: a keyboard that shrinks an Android tablet's viewport must not flip the layout while a name is typed. The editor screen carries it as `wide`; turning the device swaps the frame (pictures remount, a selection or tap draft in a tool is dropped).
- Frame: `RehearsalEditFrame` is the one place every editor mode (line, Aufstellung, Weg, Zuschneiden, Prüfen, Tauschen, neue Schritte) is laid out — phone: picture, strip, dock, tools in one column; wide: `KkRehearsalEditor` root `layout="split"` as a 12-column grid, `Main` (8: picture, strip, dock with the time readout) and `Panel` (4: the small picture, then the tools, scrolling). The dock readout (`KkRehearsalEditor.Time`) shows the time at the line to the hundredth and "Achter n · m" inside a step. The Aufstellung uses the full timeline (not Üben's compact strip) on wide.
- Pictures: on wide the stage is big and the trainer video sits in the panel (`splitPictureOf`; the phone's swap state is inverted, so stage first). Tapping the small picture (`KkRehearsalEditor.Enlarge`, swap badge) swaps them; only one `<video>` is ever mounted, so a swap remounts it. Aufstellung and Weg keep the editable stage big and show the video small without swapping; Prüfen shows the checked video big and the stage small; with no video at the line the panel has no picture.
- Inline instead of sheets: step tools drop ⋯ and list its rows (Name, Tauschen, Zusammenlegen, part rows, Löschen) under "Schritt"; renaming a step or part is a field in the panel (Abbrechen/Speichern) instead of the name sheet — both read the one sheet-store state (`Naming.editing`), so rotating mid-rename keeps it. `RehearsalEditPicker` is a bottom sheet on the phone and a titled panel section on wide (title + scope, e.g. "Alle 6 Plätze"): Formen, Übernehmen von and Blick use it. The Aufstellung panel: caption (shared `RehearsalEditFormationCaption`), picture rail, Weg · Alle wählen, then Formen (six tiles), Übernehmen von (rail), Blick (compass, with placed spots) and Wer steht hier (with one spot selected). Loose steps list their rows instead of *Einzeln …*. Zuschneiden puts the cut values (Anfang/Ende/Länge, losing note, nudges, edge switch) in the panel and leaves the picture to the stage; the line clock there is dropped (the dock shows it). The song list and the video list (lane keys) open in the panel in place of the tools, with ✕. Every sheet's content is now its own component, wrapped by the drawer on the phone. Verlauf and the page ⋯ menu stay sheets (page-level, not tools at the line).
- Kit: `KkRehearsalEditor` `layout` (`column` | `split`), `Main`, `Panel`, `Mini`, `Section`, `Rows`, `Heading`, `Time`, `Enlarge`; `Tools` and `Crop` restyle inside the panel (`[data-kk-rehearsal-panel]`: tools fill and scroll it; the cut values sit in flow). The canvas's list rows for the step tools were not taken: the panel keeps the phone's tiles (same tools, same muscle memory) and lists only what lives in sheets on the phone.
- Browser-checked at 1180×820 (light and dark) and 820×1180 / 390×664 (phone frame unchanged) on dev dance 3 with a video made from its song: line with the video small, swap, step rows, Aufstellung with Linie (writes blocked), Blick, Weg, song and video lists in the panel, Prüfen, Zuschneiden, delete with *Rückgängig*; no console errors besides the blocked writes; test video removed through the editor afterwards. Blocking writes with Playwright routes does not catch the editor's flush on page leave — one Linie reached the dev DB and was deleted again (dance 3 has no choreography).
- From review: width-only tablet rule (keyboard flip), `useLineTime` for the readout, scope on the inline pickers, the picker and the shared formation caption instead of a second copy, naming on one state, panel-scoped kit restyle and a `layout` variant instead of a boolean, the crop clock as a slot instead of a `clock` flag, sheets for loose steps and the lists stay closed on wide. Not taken: one element tree for both layouts so rotating keeps tool state (Grid vs. column; rotating mid-edit is rare and saved work is never lost), the song/video list as an `EditorTools` kind, the mini as a child slot instead of `swappable`, `aria-labelledby` instead of the repeated section label, and keeping the video mounted across a swap on wide (it reloads once per swap).
- Still open from earlier reviews (13b, 15): one selector per editor mode instead of the chained mode consts in `RehearsalEditBody`, and one shared stage frame for both stage components — moved to phase 18's sweep.

### Phase 18 — Move-outs and clean-up
Split on 2026-11-30 into 18a/18b/18c (the four tasks together outgrew the ~120k cap: the sweep alone
carries 56 orphaned modules plus the leftovers named in 15–17); 18b split again the same day into
18b (sweep) and 18c (editor refactors), docs/suites/shots became 18d. 18d became a critical page
review on 2026-11-30 (Florian: "UI UX must be perfect and as simple as possible"); its findings
outgrew one session, so it split into 18d (stage pictures and member pages), 18e (editor) and 18f
(docs, suites, shots).

### Phase 18a — The catalogue next to the running order
Goal: the planners' catalogue leaves the Probenraum; existing acts can be edited there again.
- [x] `/acts` catalogue + wishes move next to the running order (planners), without cast

Decided while building (2026-11-30):
- Route: `/events/acts` (static segment beside `/events/$eventId/running-order`); the pane is a child route — `/events/acts/new` and, again, `/events/acts/$actId` for an existing act (name, Art, Session, Gruppe, Wünsche, Gemeinsame Leute, Archivieren), which phase 10b had dropped with the details pages. Child routes declare `({})`; the layout reads `useChildMatches()` (`actsPaneOf`/`openActsPaneOf`, as in the group matcher). Wide (≥ lg): side pane beside the list, row marked selected, Escape closes; narrower: bottom drawer titled with the act's name. Closing steps back when the list is the entry behind (else it replaces), so Back never lands on the list twice; an id not in the loaded session's list redirects to the list. Creating opens the new act's pane in its session (or, with `from`, returns to the planner's Wählen as before).
- Entry points: Veranstaltungen action *Sessionsauftritte*, the planner's *Auftritte verwalten* / *Neuer Auftritt* (both now carry `from`, so back leads to that Ablauf), Mehr › *Sessionsauftritte* (running-order-only planners have no Veranstaltungen screen). The old `/acts` URL is gone (not found).
- Without cast: the pane's read-only Besetzung grid and `KkCastGrid` are removed. The catalogue keeps the people facts (faces + "n dabei", overlap gauge, *Mehrfach dabei*, person search) — they come from the group members and feed the running-order conflict checks.
- Probenraum screens no longer return to the catalogue: `ActScreenSearch` keeps only `from` (`group` | `start`) and `group`.
- Help sheet for the catalogue (*Alle Sessionsauftritte*, *Wer mehrfach dabei ist* with Zeigen, *Ein Sessionsauftritt*, *Neuer Sessionsauftritt* — planners' term per CONTEXT.md); the catalogue was the last club-app screen without help.
- Browser-checked at 420×740 (light), 390×664 (dark), 1180×820 (drawer) and 1440×900 (side pane, dark): list, existing act pane, new pane, deep link to a speech, unknown id, close/Escape and Back, help sheet; no console errors, writes blocked (none attempted).
- From review: help wording, close by history, unknown-id redirect, one catalogue path constant (`ACTS_PATH`), typed navigation instead of a string `openPane`. Not taken: route ids in `acts-pane.ts` derived from the route files (the group matcher keeps them as literals too).

### Phase 18b — Sweep
Goal: nothing of the old studio remains. (Split again on 2026-11-30 — the sweep, the spot endpoints
it orphaned and the copy filled the session; the two editor refactors left from 13b/15 moved to
phase 18c, docs/suites/shots became 18d.)
- [x] Unreferenced studio/ui/club-app modules (the 56-module orphan baseline of 16b, incl. `KkSetup*`, `KkStepNames`, `KkFacet*`) and unused exports; `scripts/studio-seed`
- [x] `Sessionsauftritt` out of member-facing copy; studio help texts checked against the new screens
- [x] Studio document leftovers named in 15: document spot changes and `partAdd` (remove or wire)

Decided while building (2026-11-30):
- Sweep by import graph (entries: route files, `main`, configs, tools; tests are not entries, so a module only its test reaches is dead with its test) plus a symbol pass (exported, used nowhere — in its file or elsewhere — or only by tests), repeated until nothing new falls out: 54 orphaned modules (the 16b baseline minus two 18a removed; website `PlaceholderPage` included), then ~150 dead exports of the old song/video desks, job editor, step setup and score (studio copy, `studio-music`/`-movement`/`-formation`/`-edits`/`-videos` helpers, `count-marks`, drag lift, key help, stock curve) with the tests of the test-only ones. Schema types beside used schemas stay (convention). `@furria/studio` and `@furria/ui` lost 58 `exports` entries nobody imports; `scripts/studio-seed` went (it wrote the dropped `act_step.description` and `act_part.main_video_id`).
- Compound members nobody uses went with their parts: `Stage.Float/Key`, `KkStageInk.Bar`, `KkTimeline.LaneNote/LaneSetup/Bracket/Keyframes/Loop`, `KkVideo.Corner/Bar/Caption/Note/Mirror`. The timeline is centre-only now: the overview bracket (`use-overview-bracket`, `overview-bracket`), `KkTimelineCanvas`, the root's `window`/`centred` props and the densities full/edit/setup/desk/film/overview with the `setup` scale are gone (`strip` and `track` stay). `@furria/studio/Timeline` (only type re-exports left) became `@furria/studio/timeline-types`.
- Document spot changes: removed, not wired — spots are written only through `PUT acts/{id}/spots` (Einstellungen, Wer steht hier) and the editor reloads after it. Gone: the changes `spotAdd/Remove/Assign` and `partAdd` (`partStart` replaced it; the `partAdd` *save write* for new parts stays), the spot save writes, the `spots` collection of the id map, the spot-order rebase and the club-app spot requests. Their last callers gone, `POST acts/{id}/spots`, `PUT …/spots/{spotId}` and `DELETE …/spots/{spotId}` were deleted with `ActSpotService.AddAsync/AssignAsync/RemoveAsync` and `ChoreographyDocument.WithoutSpot`; nothing deletes a spot now (`ChoreographyVersionKind.SpotRemoved` stays for stored history, and restoring still leaves out tracks of spots that are gone). Test helpers and the promo seed place and hand out spots through `PUT acts/{id}/spots`; the restore test removes a spot row directly (`RemoveSpotDirectlyAsync`). Also gone: 72 old studio screenshots committed by accident under `tools/screenshot/tmp-phase13` (RFC 0003 phase 14a).
- From review: the timeline parts lost their `centre === null` branches (the timeline state is `length` + `centre` only; `waveformOf`/`waveBarsOf` went), `KkStageInk.Key` went with `Stage.Key`, the count band is one value and the unread `data-kk-timeline-scale` is gone. The test helpers share `HoldSpotsAsync`, and assigning a person who holds another spot is no longer moved silently (the 400 shows). Not taken here, moved to 18c: the unused centre-scrub API with the handle-drag path, and the optional `StudioTimeline` layers no caller sets — the module sweep cannot see them because their parts are still imported.
- Copy: the Probenraum screens' fallback title, loading label, access message and landing link say *Probenraum* instead of *Sessionsauftritt*; *Sessionsauftritt* stays in the planners' catalogue, the event board and the management-group setting (planners' copy, CONTEXT.md). Help texts checked against the screens; the editor's help gained "Auf dem Tablet" (phase 17).

### Phase 18c — Editor refactors
Goal: the editor's structure is as simple as its screens. (Left from the reviews of 13b and 15;
moved out of 18b on 2026-11-30.)
- [x] One selector per editor mode in `RehearsalEditBody` instead of the chained mode consts
- [x] One shared stage frame for both stage components
- [x] Centre scrub without its unused API and handle drag (from the 18b review): `fit`/`zoomBy`/`frame`/`centreOn`/`steer*`/`letGo`/zoom flags have no consumer and every timeline target is `movable: false`, so `moveHandle`, snapping (`snapSeconds`, `TimelineSnap`, `KkTimeline.Snap`) and the long-press branch go
- [x] `StudioTimeline` without the optional layers no caller sets (`keys`, `overlay`, `focus`, part/step `onSelect`, step borders, wave beats/trim/handles/note, video sound/note), cascading to `TimelineKeysRow`, `TimelineDiamonds`, `TimelineMarks`, `TimelineVideoSoundBand`, `TimelineHandles`, `KkTimelineFocus` and their `KkTimeline` parts

Decided while building (2026-11-30):
- Mode: `editorModeOf` (`edit-mode.ts`) picks one `EditorMode` in the old order — crop › check › swap › picture › taps › line — and `RehearsalEditMode` switches over it exhaustively; the line comes in as a slot, leaving and the "back to the line" redirect read the routes from the editor context (`RehearsalEditBackToLine` replaces three copies of the same `Navigate`).
- Stage frame: `RehearsalEditStageFrame` owns the `Stage` setup (dancers' view, contain, follow framing, front label, centre line, gestures, drag readout), the grid, the measure box and the names; the formation and way stages pass only their paths, echoes, dots and handles. The shared part of both hooks is `useEditStageNames` (names + measure ref) with the `EditStageCanvas` type. The frame no longer labels the stage a second time (the picture zone around it carries the label).
- Centre scrub: the API is what the two strips read (`x`, `scale`, strip window, `pxPerSecond`, `width`); `seek` is required, tap targets come as one optional `taps` (`targets` + `onTap`, every target a span in a lane). No long press any more: a held finger that lets go without moving is a tap. Handle drag, snapping, the readout, the zoom API, `startFitted`, `editsRebuildPlayer` and the resume-on-player-swap went; `CentreTarget` lost `movable`/`tappable`/`snaps` and edge targets.
- Timeline layers: `StudioTimeline` takes `parts` (nullable) and `steps` always, plus wave counts/cuts/regions/cut-away, video blocks, lane lists and the playhead tag — nothing else. Gone with their parts: the keys row (and the `keys` row kind in `@furria/ui`), focus band, overlay, part/step buttons (with the part hint, step label, `partHintOf`, `glyphsLabelOf`, `offTimelinePlacementOf`), step borders, beats, trim, wave handles and notes, the video sound band, the wave `videos` lane and `within` clip, the reveal/drop animations of wave, steps and ticks, the played share, the block tones/lead/meta/current and the unused `sx` of the root and lane keys. `KkTimeline` lost `Diamond`, `Marks`, `Snap`, `SoundBand` and `Handle`.
- Browser-checked on dev dance 3 at 390×664 (light) and 1180×820 (dark): line, scrub, song tap (song tools), held press, Aufstellung, Weg, Üben strip; no console errors, no writes besides sign-in.
- From review: exhaustive switch, `seek` required, span-only targets, no lanes on part/step chips, required `pan`/`span`/`lane`/`current`, the redirect component, the shared names hook, the double label, `taps` as one pair, `steps` required on the timeline, unused `sx`. Not taken: splitting the picture mode into formation and way (the shared `FormationContext` keeps the selection when switching), grouping the editor-only wave fields, merging `KkTimeline.Wave` and `Played`, and giving each mode its own strip extras as slots instead of `RehearsalEditStrip`'s optional props (one strip, six callers — a design change, not a cleanup).

### Phase 18d — Review: stage pictures and member pages
Goal: every page a member sees is as simple as possible and free of layout faults. (Critical review
on a cloned dev database with a seeded dance — formations, names, a part and a trainer video —
shot at 420×740 and 390×664, light and dark.)
- [x] Small stages: the stage in a 112 px inset (Üben, step sheet, editor mini) fills it — margins scale with the field, no front label, no cue, flat plane — instead of a 60 px plane under an oversized "Publikum"
- [x] One own colour: your dot, your way, its counts and target are gold everywhere (they were red on the landing, in Üben and in the step thumbnails; red stays for errors); the facing notch is ink
- [x] One "jetzt": Üben's cue sits once, on the picture (the second one on the stage goes)
- [x] One orientation: landing, Schritte and the step sheet show the dancers' view like Üben and the editor
- [x] Step sheet: padded like every sheet, the stage contained in its picture (it overlapped the head and the "Du läufst" line), the trainer video a muted, mirrored loop of just that step without browser controls (Florian, 2026-11-30)
- [x] Hub rows: the season only when it differs from the group's session (the eyebrow wrapped)
- [x] Landing: tiles read *Training* / *Auftritt* with the evening's name below (the evening name wrapped as an eyebrow); the meta line drops the step count the Schritte row repeats; the loop shows pips only
- [x] Schritte: number first, then the picture, then the name (the number floated between); gaps read "noch ohne Schritt" like Üben
- [x] Einstellungen › Plätze: one tap target per row; a sheet holds "Tauschen mit …" and the "Darf bearbeiten" switch (Florian, 2026-11-30 — the unlabelled pencil read as "edit this row")

Decided while building (2026-11-30):
- Review stack: the dev database cloned to `furria_review` with its own media copy, branch API and vite (:5140/:3031) and a media worker, so the review could write freely; dance 3 got shapes for every step, five names, a part and a trainer video made from its song.
- Small stages are a container rule, not a prop: `stage-framing` keeps `min(1.25rem, 6cqw)` / `min(1rem, 6cqh)` room, and in a field ≤ 12rem (`SMALL_FIELD`) the front label is hidden, the plane is flat with a small radius, discs are 0.5rem and the target ring 1rem. Üben's other dancers (`muted`) are a grey disc instead of paper on paper.
- Own = gold in the stage ink: `own` disc, way and ghost lines, counts and target ring use `warning`; the facing notch is ink; the unused `moving` paint went. Üben's one cue is the picture's `KkRehearsalPractice.Cue` (solid gold); `Stage.Cue`/`KkStageInk.Cue`, the scene's cue side and `cueSideOf` were deleted.
- Dancers' view everywhere: `formationAt` (rehearsal model) maps to the dancers' view and `RehearsalFormation` draws it so; the dashed centre line left the member pictures (the editor keeps it).
- Step sheet: `KkVideo.Clip` plays `[offset, offset + step length]` muted and mirrored (`use-clip-loop`: seeks back at the end, stays on the first frame with reduced motion); the stage is `fit="contain"` in both places; the sheet root carries the sheet padding.
- Landing: *Auftritt* eyebrow with the evening's name as the foot (ellipsised at 390 px); meta "5 Tänzer · 0:53"; pips without the *Aufstellung* label (position text only beyond eight).
- Einstellungen: rows are `KkRehearsalSettings.SeatButton` (chevron) when the viewer may swap or grant, plain rows otherwise; the seat sheet (`?sheet=rehearsal-settings-seat`) holds the *Darf bearbeiten* switch (locked on with *Gruppenleitung* for leads) and *Tauschen mit* rows (swap icon) — a swap closes the sheet and keeps the undo notice. `KkRehearsalSettings.Edit`/`SeatMark` went; `Swap` stays for *Wer steht hier*.
- From review: the clip window comes from the model (`RehearsalVideo.fromSeconds`/`toSeconds` — a video starting inside the step looped past its end), the loop checks the end every frame instead of on `timeupdate`, a swap no longer empties the sheet while it slides out, a row opens a sheet only when there is something to swap or grant, one `seatRow` paint for both seat parts, the lead note comes from the hook, gold text via `goldInkOf`, the facing notch hidden in small fields. Not taken: a shared disabled-opacity token, one video element for `Picture` and `Clip`, an elevated `KkChip` instead of the cue part.
- Found for 18e: *Reihe quer*/*Reihe tief* stack dancers who share a column or row (seen on dance 3), the timeline song meta over the wave, the compact strip with part and video lanes, a video shown off the line, "Gespeichert" on the stage, rail labels over their pictures.

### Phase 18e — Review: the editor
Goal: the editor is as simple as its member pages and free of layout faults.
- [x] Timeline: song name and meta never cover the wave or clip with four lanes; the compact strip (Aufstellung, Weg) keeps a readable wave with part and video lanes
- [x] Picture: a video shows only while it covers the line; "Gespeichert" no longer sits on the stage
- [x] Aufstellung: rail labels below their pictures; the stage keeps one place across modes; a new dance shows its dancers before the first shape
- [x] Formen: *Reihe quer* / *Reihe tief* never stack dancers on one point
- [x] Tablet pass (1180×820) and the remaining editor findings

Decided while building (2026-11-30):
- Timeline: the songs get their own band above the wave (`--kk-timeline-song-band`, set on the root when a song region is drawn) instead of covering it; the label is one line — number, name, length · steps — and sticks to the left edge like a part name. The root grows with its lanes (`max(density height, lanes + song band + least wave)`, least wave 2rem on the track, 1.5rem on the strip); the regular video lane is 2rem. The unused count band went. Phone track with all four lanes: 172 px with a 32 px wave (was 160 px with 30 px under the label). The compact strip draws no song labels; with part and video lanes it is 72 px with a 24 px wave (was 52 px, 4 px wave).
- Picture: the editor picks its video with `lineVideoOf` — the newest video covering the line, the step's preferred one first; Üben keeps `practiceVideoOf` (which now falls back from `lineVideoOf` to the step's video and the part's still). `usePracticeVideo` takes the rule as a `videoAt` selector. The line view frames the whole stage like the Aufstellung (`PracticeStageLayer` takes a `frame`; Üben gets its follow frame from `useFollowFrame`).
- "Gespeichert": a header slot for full-screen screens — `KkScreenStatus` portals into a host in the bar (next to help and ⋯), the live region sits on the portalled content; the editor's save state moved there (the RFC's header design). The undo bar and upload chip stay on the picture.
- Aufstellung and Weg keep one stage place: Weg shows the same picture rail (stills of the steps with a way; a tap opens that step's ways, `showWay`, which `openWay` now uses too) and drops the "Schritt spielt langsam" note that grew the tools mid-drawing (the help says it). Rail pictures size to the stage thumb (they were 36 px and overflowed onto their labels); the current still's inset ring had no `px` and never drew.
- A new dance shows its dancers: spots with no place in a picture wait dimmed in a row at the front (`waitingFormationOf`) and are dragged onto the stage; *Formen* still places everyone.
- Rows: `distributedOf` keeps at least 1.5 m between neighbours (closer only when the stage is too narrow), widened around the row's middle and kept inside the stage margin — dancers who shared a column or row (dance 3, steps 4 and 5) are spread instead of stacked.
- Narrow stage rule 17rem → 13rem: the phone Aufstellung at 390×664 (216 px plane) lost its spot numbers.
- Browser-checked on the review stack (dance 3; an unplaced spot and dance 4's spots added and removed again) at 420×740 light, 390×664 dark and 1180×820: line with and without a video at the line, sticky song label, Aufstellung, Weg with the rail, *Reihe quer* on stacked dancers, waiting spot, Üben unchanged; no console errors.
- From review: the status host mounts with the bar's trailing group even without other actions, the live region on the content, `useShellHost` for the host, the name observed for sticky room, `clip` for the label, the shared video rule, the follow frame as a hook, `openWay` through `showWay` (still locked without placed spots), a narrow-stage test row. Not taken: a pan context for the three sticky timeline parts (a timeline refactor, not a fix), `usePracticeVideo` taking only player and videos, a standalone save-state primitive outside `KkRehearsalEditor`, keeping the status in a folded bar (nothing folds the bar today).

### Phase 18f — Docs, suites and shots
Goal: the RFC closes with docs in step and every suite green.
- [x] CONTEXT.md/ADR cross-check; plan `plan/club-app/probenraum.md` marked done
- [x] Full web + backend suites, `pnpm shot` of all Probenraum routes

Decided while building (2026-11-30):
- Docs: ADR-0045 and ADR-0046 match what was built. CONTEXT.md corrected where the build moved on — *Spot* no longer lists "spot removed" as a way a version is written (nothing removes a single spot since 18b; old versions may still record one) and gains the waiting row for spots without a place; *Music* drops *Verschieben* (the song list orders with up/down); *Probenraum* gains practice resume per member (*ab Schritt n*, phase 11); *Trainer video* gains the video-at-the-line rule (18e). The page plan is marked done and points here.
- Suites, all green: backend (tests image, built once, every class) — build 0 warnings, CSharpier clean, analyzer tests 25/25, API tests 1930 with 0 failed (35 explicit tests not run); web — Biome clean on every tracked file, typecheck of all six packages, tests club-app 473, studio 337, website 40, website-pictures 4 (api-client and ui have none), `vite build` of club-app and website.
- Shots: `pnpm shot` waits for network idle, which the live stream never reaches, so the review script shot all 19 Probenraum routes (group hub row, landing, Üben, Schritte, step sheet, Einstellungen, the editor with songs, crop, videos, check, Anfang, Aufstellung, Weg, Tauschen, neue Schritte, Verlauf, and the planners' catalogue with an act) at 420×740 and 390×664 light and dark and at 1180×820. Testcontainers' network changes break a host-network browser, so shots and the backend suite must not run at the same time.
- Found by the shots and fixed: on a landscape tablet the landing's stage loop filled the width and pushed *Üben* off the screen — the landing is now a centred column of at most 36rem; the step sheet's picture grew taller than the screen — it is now at most half the screen high, centred.

## Risks & alternatives
- **Size.** 18 phases touch ~45k lines; each phase deletes what it replaced so the old and the new
  never live side by side for long. Phases 1–8 change data under the current screens, which must
  keep working until phases 9–17 replace them. The branch merges once all phases are done; between
  phases 12 and 15 the editor on the branch has no formation tools yet.
- **Per-border matching cost/quality.** Synchronous per border in the API request; a dance has
  ≤ ~60 borders. Low confidence keeps the song-level position and flags it — never a silent move.
- **Downbeat scoring** may be wrong on unusual music; it only applies with a clear margin, and
  hand-set beats always win.
- **Data deletion.** Cast changes, evening variants and pending final files are deleted (Beta data,
  ADR-0045/0046).
- **Anchors stay file + moment**; split halves cannot overlap, so no anchor becomes ambiguous.
  Anchoring by song id was considered and rejected (rewrites every keyframe for no user gain).
- **Rejected helpers** (voice, auto borders, AI naming, auto mirror partners, missing-list,
  draft/publish, tutorial) and **deferred helpers** — see Out of scope.

## Out of scope
- Weiterführen (copying a dance into the next session); evening variants; a guided setup flow.
- Count-in, "Zur nächsten Lücke", "Hier bearbeiten" from Üben, "Ansehen als …", a second guess for
  ambiguous video placement, recording inside the editor, remote buttons, offline use, stage guides
  and hints, section marks in the waveform, formation from a hall video.
