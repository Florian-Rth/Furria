import type { SaveStatus } from '@furria/studio/autosave';
import type { FormationShape } from '@furria/studio/formation-shapes';
import type { WalkEdge } from '@furria/studio/step-walks';
import type { StepBorderSide } from '@furria/studio/studio-changes';
import { cutClockOf } from '@furria/studio/studio-copy';
import type { CutEdge } from '@furria/studio/studio-cuts';
import { clockOf } from '@furria/studio/timeline-step-copy';
import type { KkIconName } from '@furria/ui/KkIcon';
import type { VideoPlaceState } from './edit-view';
import type { UndoAction } from './hooks/use-editor-undo';
import { countsTextOf, secondsTextOf } from './walk-copy';
import type { WalkSpan } from './walk-span';

export const beatTextOf = (eight: number, count: number): string => `Achter ${eight} · ${count}`;

export const EDITOR_SCREEN_LABEL = 'Bearbeiten';
export const EDITOR_PICTURE_LABEL = 'Bühne und Trainervideo an der Linie';
export const EDITOR_TIMELINE_LABEL = 'Der Tanz auf der Musik, ziehen verschiebt die Linie';
export const EDITOR_TOOLS_LABEL = 'Werkzeuge an der Linie';
export const EDITOR_MENU_LABEL = 'Mehr zum Bearbeiten';
export const EDITOR_PANEL_LABEL = 'Werkzeugleiste';
export const MINI_PICTURE_LABEL = 'Kleines Bild';
export const LINE_TIME_LABEL = 'Zeit an der Linie';
export const STEP_MORE_TITLE = 'Schritt';
export const NAME_CANCEL = 'Abbrechen';
export const SONGS_CLOSE = 'Songs schließen';
export const VIDEOS_CLOSE = 'Videos schließen';
export const HISTORY_TITLE = 'Verlauf';
export const COUNT_SNAP_LABEL = 'Auf Zählzeit einrasten';
export const SONGS_TITLE = 'Songs';
export const SONGS_OPEN_LABEL = 'Songs ordnen';
export const NO_MUSIC = 'Noch keine Musik';
export const NO_STEP_HERE = 'noch ohne Schritt';
export const WITHOUT_STEPS = 'ohne Schritte';
export const UNSELECT_SONG = 'Auswahl aufheben';
export const SONG_MORE = 'Mehr zum Song';
export const SONG_MORE_TITLE = 'Song';
export const CROP = 'Zuschneiden';
export const SPLIT = 'Teilen';
export const BEAT = 'Takt';
export const BEAT_CLOSE = 'Takt schließen';
export const BEAT_MORE = 'Mehr zum Takt';
export const BEAT_MORE_TITLE = 'Tempo';
export const BAR_ONE_HERE = 'Takt 1 setzen';
export const BAR_ONE = 'Takt 1';
export const BAR_ONE_EARLIER = 'Takt 1 eine Zählzeit früher';
export const BAR_ONE_LATER = 'Takt 1 eine Zählzeit später';
export const TEMPO_HERE = 'Auch hier Takt 1';
export const COUNT_CLICK = 'Klick';
export const TEMPO_HALF = 'Halb so schnell';
export const TEMPO_DOUBLE = 'Doppelt so schnell';
export const AS_DETECTED = 'Wie erkannt';
export const NO_BEAT = 'Keine Zählzeiten erkannt';
const TEMPO_FORMAT = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const beatFactOf = (tempoBpm: number, byHand: boolean): string =>
  `${TEMPO_FORMAT.format(tempoBpm)} BPM · ${byHand ? 'von Hand' : 'erkannt'}`;

export const beatTitleOf = (name: string): string => `Takt · ${name}`;
export const START_HERE = 'Anfang hier';
export const END_HERE = 'Ende hier';
export const DONE = 'Fertig';
export const CANCEL = 'Abbrechen';
export const CROP_CANCEL = 'Zuschneiden abbrechen';
export const CROP_PICTURE_LABEL = 'Schnitt des Songs';
export const CROP_PANEL_LABEL = 'Schnitt an der Linie';
export const CROP_READOUT_LABEL = 'Anfang, Ende und Länge des Schnitts';
export const AT_LINE = 'An der Linie';
export const CUT_START = 'Anfang';
export const CUT_END = 'Ende';
export const CUT_LENGTH = 'Länge';
export const NUDGES_LABEL = 'Schnitt fein verschieben';
export const UNDO_TEXT = 'Rückgängig';
export const SAVE_RETRY_LABEL = 'Erneut speichern';
export const VIDEO_ADD = 'Video hinzufügen';
export const VIDEO_CHECK = 'Prüfen';
export const VIDEO_PREFER = 'Bevorzugen';
export const VIDEO_DELETE = 'Löschen';
export const VIDEO_UNSURE = 'Stelle unsicher';
export const VIDEO_UNSELECT = 'Video abwählen';
export const VIDEO_NO_STEP = 'Bei keinem Schritt';
export const VIDEO_WAITING = 'Wird vorbereitet …';
export const VIDEO_CHECK_CANCEL = 'Prüfen abbrechen';
export const VIDEO_CHECK_PICTURE_LABEL = 'Video prüfen';
export const VIDEO_STARTS_HERE = 'Ab hier';
export const VIDEO_FROM_START = 'Von vorn';
export const VIDEO_SOUND = 'Videoton';
export const VIDEO_SOUND_ON = 'Videoton an';
export const VIDEO_FITS = 'Passt';
export const VIDEO_START_LABEL = 'Video ab';
export const VIDEO_NUDGES_LABEL = 'Video fein verschieben';
export const VIDEO_NOT_FOUND = 'Musik nicht gefunden';
export const VIDEO_NOT_FOUND_FACT = 'An der Linie anlegen und prüfen';
export const VIDEO_DELETED = 'Video gelöscht';
export const VIDEO_CHECKED = 'Video geprüft';
export const VIDEO_MOVED = 'Video verschoben';
export const VIDEO_UPLOAD_LABEL = 'Video wird hochgeladen';
export const VIDEO_UPLOAD_DISMISS = 'Fehlgeschlagenes Hochladen ausblenden';
export const VIDEO_ALIGNING = 'Video wird an der Musik ausgerichtet …';
export const VIDEO_FAILED_DISMISS = 'Hinweis ausblenden';
export const VIDEO_UPLOAD_RESUME = 'Fortsetzen';
export const VIDEO_UPLOAD_RESUME_LABEL = 'Hochladen fortsetzen';
export const VIDEOS_TITLE = 'Videos';
export const VIDEOS_OPEN_LABEL = 'Alle Videos';
export const NO_VIDEOS = 'Noch keine Videos';
export const STEP_STARTS_HERE = 'Schritt beginnt hier';
export const STEP_ENDS_HERE = 'Schritt endet hier';
export const TAPS_CANCEL = 'Neue Schritte verwerfen';
const TAPS_REACHED_STEP = 'bis zum nächsten Schritt';
const TAPS_REACHED_END = 'bis zum Ende der Musik';
export const STEP_MORE = 'Mehr zum Schritt';
export const STEP_MENU_LABEL = 'Mehr zum Schritt';
export const STEP_NAME = 'Name';
export const NAME_LABEL = 'Name';
export const STEP_NAME_TITLE = 'Schritt benennen';
export const NAME_SAVE = 'Speichern';
export const NAME_SHEET_ID = 'rehearsal-name';
export const SWAP = 'Tauschen';
export const SWAP_CANCEL = 'Tauschen abbrechen';
export const SWAP_PICK = 'Mit welchem Schritt?';
export const SONG_NAME_TITLE = 'Song benennen';
export const VIDEO_NAME_TITLE = 'Video benennen';
export const SONG_RENAMED = 'Song umbenannt';
export const VIDEO_RENAMED = 'Video umbenannt';
export const RENAME = 'Name';
export const STEP_DELETE = 'Löschen';
export const BORDER_FITS = 'Passt';
const END_SHIFT = 'Ende';
const START_SHIFT = 'Anfang';
export const VERSIONS_LABEL = 'Gespeicherte Fassungen';
export const VERSION_CURRENT = 'aktuell';
export const VERSION_RESTORE = 'Wiederherstellen';
export const VERSIONS_LOADING = 'Fassungen werden geladen …';

const SAVE_TEXT: Record<SaveStatus, string> = {
  saved: 'Gespeichert',
  saving: 'Speichert …',
  failed: 'Nicht gespeichert · Erneut',
};

const EDGE_TEXT: Record<CutEdge, string> = { start: CUT_START, end: CUT_END };

export const saveTextOf = (status: SaveStatus): string => SAVE_TEXT[status];

export const saveLabelOf = (status: SaveStatus): string =>
  status === 'failed' ? SAVE_RETRY_LABEL : SAVE_TEXT[status];

export const edgeTextOf = (edge: CutEdge): string => EDGE_TEXT[edge];

export const edgeSwitchLabelOf = (edge: CutEdge): string =>
  `${EDGE_TEXT[edge]} wird verschoben, tippen für ${EDGE_TEXT[edge === 'start' ? 'end' : 'start']}`;

const stepCountTextOf = (count: number): string =>
  count === 1 ? '1 Schritt' : `${count} Schritte`;

export const songMetaTextOf = (lengthSeconds: number, stepCount: number): string =>
  `${clockOf(lengthSeconds)} · ${stepCount === 0 ? WITHOUT_STEPS : stepCountTextOf(stepCount)}`;

export const cropTitleOf = (name: string): string => `${CROP} · ${name}`;

export const moveUpLabelOf = (name: string): string => `${name} nach oben`;

export const moveDownLabelOf = (name: string): string => `${name} nach unten`;

const listedOf = (numbers: readonly number[]): string => {
  const last = numbers.at(-1);

  return numbers.length < 2 || last === undefined
    ? numbers.join('')
    : `${numbers.slice(0, -1).join(', ')} und ${last}`;
};

const LISTED_STEPS_MOST = 3;

export const losingNoteOf = (numbers: readonly number[]): string | null => {
  if (numbers.length === 0) {
    return null;
  }
  if (numbers.length === 1) {
    return `Schritt ${listedOf(numbers)} verliert seine Musik`;
  }

  return numbers.length > LISTED_STEPS_MOST
    ? `${numbers.length} Schritte verlieren ihre Musik`
    : `Schritt ${listedOf(numbers)} verlieren ihre Musik`;
};

export const withoutMusicOf = (count: number): string | null =>
  count === 0 ? null : `${stepCountTextOf(count)} ohne Musik`;

export const songCroppedOf = (number: number, lengthChange: number): string => {
  if (lengthChange < 0) {
    return `Song ${number} gekürzt`;
  }

  return lengthChange > 0 ? `Song ${number} verlängert` : `Song ${number} zugeschnitten`;
};

export const songSplitOf = (number: number): string => `Song ${number} geteilt`;

export const barOneMovedOf = (number: number): string => `Takt 1 in Song ${number} gesetzt`;

export const tempoChangedOf = (number: number): string => `Tempo von Song ${number} geändert`;

export const beatDetectedOf = (number: number): string => `Song ${number} wieder wie erkannt`;

export const SONGS_REORDERED = 'Reihenfolge der Songs geändert';

export const ADD_SONG = 'Song hinzufügen';
export const INSERT_SONG = 'Song hier einfügen';
export const REPLACE = 'Ersetzen';
export const REMOVE = 'Entfernen';
export const MUSIC_END = 'Ende';
export const NEW_SONG = 'Neuer Song';
export const SONG_PREPARING = 'Wird vorbereitet …';
export const FILE_ANALYSING = 'Neue Datei wird ausgewertet …';
export const REPLACING = 'Wird ersetzt …';
export const NO_MATCH = 'Passt zu keinem Song';
export const APPEND_AS_NEW = 'Als neuen Song anfügen';
export const WITH_REPLACE = 'Mit ersetzen';
export const REPLACE_CANCEL = 'Ersetzen abbrechen';
export const UPLOAD_DISMISS = 'Ausblenden';
export const CROP_LEAVE = 'Zurück zur Musik';
export const MATCH_TIMED_OUT = 'Die neue Datei ließ sich nicht auswerten.';

export const newSongsTitleOf = (count: number): string =>
  count === 1 ? NEW_SONG : `${count} neue Songs`;

export const songsAddedOf = (count: number): string =>
  count === 1 ? 'Song hinzugefügt' : `${count} Songs hinzugefügt`;

export const songRemovedOf = (number: number): string => `Song ${number} entfernt`;

export const songsReplacedOf = (numbers: readonly number[]): string =>
  `Song ${listedOf([...numbers].sort((left, right) => left - right))} ersetzt`;

export const replaceTitleOf = (name: string): string => `${REPLACE} · ${name}`;

export const alsoHoldsOf = (numbers: readonly number[]): string =>
  `Enthält auch Song ${listedOf(numbers)} – mit ersetzen?`;

export const onlyThisOf = (number: number): string => `Nur Song ${number}`;

export const removeLabelOf = (name: string): string => `${name} entfernen`;

export const insertLabelOf = (name: string): string => `Song vor ${name} einfügen`;

export const versionRestoredOf = (version: number): string =>
  `Fassung ${version} wiederhergestellt`;

const SHIFT_TEXT: Record<StepBorderSide, string> = { start: START_SHIFT, end: END_SHIFT };

export const shiftTextOf = (border: StepBorderSide): string => SHIFT_TEXT[border];

export const shiftLabelOf = (border: StepBorderSide): string =>
  `${SHIFT_TEXT[border]} des Schritts verschieben`;

export const earlierLabelOf = (border: StepBorderSide): string => `${SHIFT_TEXT[border]} früher`;

export const laterLabelOf = (border: StepBorderSide): string => `${SHIFT_TEXT[border]} später`;

export const checkFactOf = (border: StepBorderSide): string => `${SHIFT_TEXT[border]} prüfen`;

export const mergeWithOf = (number: number): string => `Mit Schritt ${number} zusammenlegen`;

const openStepTitleOf = (startSeconds: number): string => `ab ${clockOf(startSeconds)}`;

const MUSIC_END_TOLERANCE_SECONDS = 0.01;

export const tapsTitleOf = (open: number | null, limit: number, length: number): string => {
  if (open !== null) {
    return openStepTitleOf(open);
  }

  return limit >= length - MUSIC_END_TOLERANCE_SECONDS ? TAPS_REACHED_END : TAPS_REACHED_STEP;
};

export const newStepsOf = (count: number): string | null => (count === 0 ? null : `${count} neu`);

export const tappedTagOf = (number: number, count: number | null): string =>
  count === null ? `Schritt ${number}` : `Schritt ${number} · auf ${count}`;

export const stepsMadeOf = (count: number): string =>
  count === 1 ? '1 Schritt angelegt' : `${count} Schritte angelegt`;

export const stepSplitOf = (number: number): string => `Schritt ${number} geteilt`;

export const STEPS_MERGED = 'Zusammengelegt';

export const mergedStepsOf = (number: number): string => `Schritt ${number} und ${number + 1}`;

export const stepDeletedOf = (number: number): string => `Schritt ${number} gelöscht`;

export const stepRenamedOf = (number: number): string => `Schritt ${number} umbenannt`;

export const borderMovedOf = (border: StepBorderSide, number: number): string =>
  `${SHIFT_TEXT[border]} von Schritt ${number} verschoben`;

export const borderCheckedOf = (border: StepBorderSide, number: number): string =>
  `${SHIFT_TEXT[border]} von Schritt ${number} passt`;

const SWAP_OPEN_SIDE = '…';

export const swapSideOf = (number: number, name: string): string =>
  name.trim() === '' ? `Schritt ${number}` : `${number} ${name}`;

export const swapTitleOf = (picked: string, other: string | null): string =>
  `${picked} ↔ ${other ?? SWAP_OPEN_SIDE}`;

export const STEPS_SWAPPED = 'Getauscht';

export const swappedStepsOf = (number: number, otherNumber: number): string =>
  `Schritt ${Math.min(number, otherNumber)} und ${Math.max(number, otherNumber)}`;

export const BRING_BACK = 'Zurückholen';
export const ONE_BY_ONE = 'Einzeln …';
export const UNSELECT_LOOSE = 'Auswahl aufheben';
export const LOOSE_TITLE = 'Schritte ohne Musik';
export const UNNAMED_LOOSE_STEP = 'Ohne Namen';

const LOOSE_LENGTH = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const looseChipTextOf = (count: number): string => `${count} ohne Musik`;

export const looseTitleOf = (count: number): string => `${stepCountTextOf(count)} ohne Musik`;

export const looseLengthOf = (seconds: number | null): string | null =>
  seconds === null ? null : `${LOOSE_LENGTH.format(seconds)} s lang`;

export const looseNamesOf = (names: readonly string[]): string | null =>
  names.length === 0 ? null : names.join(', ');

export const stepsBroughtBackOf = (count: number): string =>
  `${stepCountTextOf(count)} zurückgeholt`;

export const looseDeletedOf = (count: number): string => `${stepCountTextOf(count)} gelöscht`;

export const bringBackLabelOf = (name: string): string => `${name} zurückholen`;

export const deleteLabelOf = (name: string): string => `${name} löschen`;

export const FORMATION = 'Aufstellung';
export const FORMATION_CLOSE = 'Aufstellung schließen';
export const FORMATION_PICTURE_LABEL =
  'Aufstellung auf der Bühne: Platz antippen wählt ihn, ziehen verschiebt';
export const FORMATION_TOOLS_LABEL = 'Werkzeuge für die Aufstellung';
export const FORMATION_RAIL_LABEL = 'Aufstellungen des Tanzes';
export const DANCE_END = 'Schluss';
export const SHAPES = 'Formen';
export const COPY_FROM = 'Übernehmen';
export const COPY_FROM_TITLE = 'Übernehmen von';
export const SELECT_ALL = 'Alle';
export const SELECT_ADDING = 'Auswählen';
export const SELECTION_LABEL = 'Auswahl';
export const NOTHING_PICKED = 'Nichts gewählt';
export const SELECTION_CLEAR = 'Auswahl aufheben';
export const FREE_SPOT = 'frei';
export const NO_SPOTS = 'Noch keine Plätze';

const SHAPE_TEXT: Record<FormationShape, string> = {
  line: 'Linie',
  circle: 'Kreis',
  block: 'Block',
  rowAcross: 'Reihe quer',
  rowDeep: 'Reihe tief',
  mirror: 'Spiegeln',
};

const SHAPED_TEXT: Record<FormationShape, string> = {
  line: 'Linie gestellt',
  circle: 'Kreis gestellt',
  block: 'Block gestellt',
  rowAcross: 'Reihe quer gestellt',
  rowDeep: 'Reihe tief gestellt',
  mirror: 'Gespiegelt',
};

export const shapeTextOf = (shape: FormationShape): string => SHAPE_TEXT[shape];

export const shapedTextOf = (shape: FormationShape): string => SHAPED_TEXT[shape];

const spotsTextOf = (count: number): string => (count === 1 ? '1 Platz' : `${count} Plätze`);

export const pictureNameOf = (number: number | null): string =>
  number === null ? DANCE_END : `Schritt ${number}`;

export const pictureTitleOf = (stepTitle: string): string => `${stepTitle} · Beginn`;

export const stillTextOf = (number: number | null): string =>
  number === null ? DANCE_END : String(number);

export const stillLabelOf = (
  number: number | null,
  stepTitle: string,
  suggested: boolean,
): string => {
  const picture =
    number === null ? 'Aufstellung am Schluss' : `Aufstellung zu Beginn von ${stepTitle}`;

  return suggested ? `${picture}, vorgeschlagen` : picture;
};

const ofSpotsTextOf = (all: number): string => (all === 1 ? '1 Platz' : `${all} Plätzen`);

export const placedFactOf = (placed: number, all: number): string => {
  if (all === 0) {
    return NO_SPOTS;
  }

  return placed === all ? spotsTextOf(all) : `${placed} von ${ofSpotsTextOf(all)}`;
};

export const pickedTextOf = (count: number): string => `${spotsTextOf(count)} gewählt`;

export const scopeTextOf = (picked: number, all: number): string =>
  picked > 0 ? pickedTextOf(picked) : `Alle ${spotsTextOf(all)}`;

export const movedTextOf = (count: number): string =>
  count === 1 ? 'Platz verschoben' : `${count} Plätze verschoben`;

export const copiedFromOf = (number: number | null): string =>
  number === null ? 'Vom Schluss übernommen' : `Von Schritt ${number} übernommen`;

export const WAY = 'Weg';
export const BACK_TO_FORMATION = 'Zurück zur Aufstellung';
export const WAY_PICTURE_LABEL =
  'Wege auf der Bühne: Platz halten und zeichnen, Punkt ziehen biegt den Weg, antippen wählt';
export const WAY_TOOLS_LABEL = 'Werkzeuge für die Wege';
export const WAY_HINT = 'Platz halten und zeichnen';
export const WAY_RAIL_LABEL = 'Wege des Tanzes';
export const STRAIGHT_WAY = 'Weg gerade';
export const WAY_BENT = 'Weg gebogen';

export const waysIntoOf = (number: number | null, stepTitle: string): string =>
  number === null ? 'Wege zum Schluss' : `Wege zu ${stepTitle}`;

export const drawingFactOf = (number: number, firstName: string | null): string =>
  `${number} ${firstName ?? FREE_SPOT} · zeichnet`;

export const drawnTextOf = (number: number, firstName: string | null): string =>
  firstName === null ? `Weg von Platz ${number} gezeichnet` : `Weg von ${firstName} gezeichnet`;

export const straightenedTextOf = (count: number): string =>
  count === 1 ? 'Weg gerade' : `${count} Wege gerade`;

export const WALK_IN = 'Hinlaufen';
export const WALK = 'Laufen';
export const NOT_WALKING = 'Nicht laufen';
export const WALK_PICTURE_LABEL = 'Laufen auf der Bühne: alle an der Linie, antippen wählt';
export const WALK_TOOLS_LABEL = 'Werkzeuge für das Laufen';
export const WALK_RAIL_LABEL = 'Schritte, in die gelaufen wird';
export const WALK_REMOVED = 'Laufen entfernt';
export const NO_WALK = 'läuft nicht';

const WALK_EDGE_TEXT: Record<WalkEdge, string> = { start: 'Beginn', end: 'Ende' };

export const walkEdgeTextOf = (edge: WalkEdge): string => WALK_EDGE_TEXT[edge];

export const walkEdgeLabelOf = (edge: WalkEdge): string =>
  `${WALK_EDGE_TEXT[edge]} des Laufens verschieben`;

export const walkEarlierLabelOf = (edge: WalkEdge): string => `${WALK_EDGE_TEXT[edge]} früher`;

export const walkLaterLabelOf = (edge: WalkEdge): string => `${WALK_EDGE_TEXT[edge]} später`;

export const walkMovedTextOf = (edge: WalkEdge, counts: number): string =>
  counts < 0 ? walkEarlierLabelOf(edge) : walkLaterLabelOf(edge);

export const walkedInTextOf = (count: number): string =>
  count === 1 ? 'Läuft hin' : `${count} laufen hin`;

export const walkTitleOf = (number: number | null, stepTitle: string): string =>
  number === null ? 'Laufen zum Schluss' : `Laufen zu ${stepTitle}`;

const WALK_METRES = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const walkTargetOf = (number: number | null): string =>
  number === null ? 'dem Schluss' : `Schritt ${number}`;

const walkLengthTextOf = (span: WalkSpan): string => {
  switch (span.kind) {
    case 'eight':
      return countsTextOf(span.last - span.first + 1);
    case 'counts':
      return countsTextOf(span.length);
    case 'seconds':
      return secondsTextOf(span.length);
  }
};

export const walkingFactOf = (span: WalkSpan): string => `läuft ${walkLengthTextOf(span)} davor`;

const walkSpanTextOf = (span: WalkSpan, target: string): string => {
  switch (span.kind) {
    case 'eight':
      return span.first === span.last
        ? `Zählzeit ${span.first} vor ${target}`
        : `Zählzeit ${span.first}–${span.last} vor ${target}`;
    case 'counts':
      return span.early === 0
        ? `${countsTextOf(span.length)} vor ${target}`
        : `${countsTextOf(span.length)} bis ${span.early} vor ${target}`;
    case 'seconds':
      return span.early === 0
        ? `${secondsTextOf(span.length)} vor ${target}`
        : `${secondsTextOf(span.length)} bis ${secondsTextOf(span.early)} vor ${target}`;
  }
};

export const walkWindowFactOf = (span: WalkSpan, number: number | null, metres: number): string =>
  `${walkSpanTextOf(span, walkTargetOf(number))} · ${WALK_METRES.format(metres)} m`;

export const FORMATION_MORE = 'Mehr zur Aufstellung';
export const FACING = 'Blick';
export const FACING_COMPASS = 'Blickrichtung wählen';
export const FACING_FREE = 'frei';
export const FACING_FREE_LABEL = 'Blick frei lassen';
export const FACING_MIXED = 'verschieden';

const FACING_TEXT: Readonly<Record<number, string>> = {
  0: 'nach vorn',
  45: 'nach vorn rechts',
  90: 'nach rechts',
  135: 'nach hinten rechts',
  180: 'nach hinten',
  225: 'nach hinten links',
  270: 'nach links',
  315: 'nach vorn links',
};

export const facingTextOf = (point: number | null): string =>
  point === null ? FACING_FREE : (FACING_TEXT[point] ?? `${point}°`);

export const facingLabelOf = (point: number): string => `Blick ${facingTextOf(point)}`;

export const facedTextOf = (point: number | null): string =>
  point === null ? 'Blick frei' : `Blick ${facingTextOf(point)}`;

export const HOLDER = 'Wer steht hier';
export const HOLDS_HERE = 'steht hier';
export const HOLDER_SWAP = 'tauschen';
export const LEAVE_FREE = 'Frei lassen';

export const holderTitleOf = (number: number): string => `Wer steht auf Platz ${number}?`;

export const holderSwapLabelOf = (name: string, number: number): string =>
  `${name} auf Platz ${number} stellen`;

export const heldTextOf = (firstName: string, number: number): string =>
  `${firstName} steht auf Platz ${number}`;

export const freedTextOf = (number: number): string => `Platz ${number} frei`;

const VIDEO_DATE = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});
const VIDEO_TIME = new Intl.DateTimeFormat('de-DE', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const videoTitleOf = (name: string | null, filmedAt: string): string =>
  name ?? `Video ${VIDEO_DATE.format(new Date(filmedAt))} ${VIDEO_TIME.format(new Date(filmedAt))}`;

export const videoStepsTextOf = (numbers: readonly number[]): string | null => {
  const first = numbers[0];
  const last = numbers.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }

  return first === last ? `Schritt ${first}` : `Schritt ${first}–${last}`;
};

export const videoStartTextOf = (seconds: number): string =>
  seconds < 0 ? `−${cutClockOf(-seconds)}` : cutClockOf(seconds);

export const videoPlacedTextOf = (stepsText: string | null, startSeconds: number): string =>
  stepsText === null
    ? `Video liegt ab ${videoStartTextOf(startSeconds)}`
    : `Video liegt bei ${stepsText}`;

export const videoNudgeLabelOf = (delta: number): string =>
  `Video ${String(Math.abs(delta)).replace('.', ',')} s ${delta > 0 ? 'später' : 'früher'}`;

export const VIDEO_PLACE_TEXT: Record<Exclude<VideoPlaceState, 'placed'>, string> = {
  processing: VIDEO_WAITING,
  failed: 'Ließ sich nicht vorbereiten',
  noMusic: NO_MUSIC,
  cutAway: 'Musik dazu weggeschnitten',
  musicMissing: 'Song dazu entfernt',
  aligning: 'Wird an der Musik ausgerichtet …',
  notFound: VIDEO_NOT_FOUND,
};

export const placedVideoMetaOf = (stepsText: string | null, unsure: boolean): string => {
  const steps = stepsText ?? VIDEO_NO_STEP;

  return unsure ? `${steps} · ${VIDEO_UNSURE}` : steps;
};

export const videoShowLabelOf = (title: string): string => `${title} an der Linie zeigen`;

export const videoCheckLabelOf = (title: string): string => `${title} an der Linie prüfen`;

export const videoDeleteLabelOf = (title: string): string => `${title} löschen`;

export const videoUploadTextOf = (count: number, meta: string, failed: boolean): string => {
  if (failed) {
    return count === 1 ? `Video · ${meta}` : `${count} Videos · ${meta}`;
  }

  return count === 1
    ? `Video wird hochgeladen · ${meta}`
    : `${count} Videos werden hochgeladen · ${meta}`;
};

export const placedVideoTextOf = (text: string, fact: string | null): string =>
  fact === null ? text : `${text} · ${fact}`;

export const UPLOAD_WAITING = 'wartet auf Verbindung';

export const uploadStateTextOf = (meta: string, waiting: boolean): string =>
  waiting ? `${meta} · ${UPLOAD_WAITING}` : meta;

export const videoPreparingTextOf = (count: number): string =>
  count === 1 ? 'Video wird vorbereitet …' : `${count} Videos werden vorbereitet …`;

export const videoFailedTextOf = (count: number): string =>
  count === 1
    ? 'Video ließ sich nicht vorbereiten'
    : `${count} Videos ließen sich nicht vorbereiten`;

export const UNDO_ACTION_TEXT: Record<UndoAction, string> = {
  undo: UNDO_TEXT,
  check: VIDEO_CHECK,
};

export const UNDO_ACTION_ICON: Record<UndoAction, KkIconName> = {
  undo: 'undo',
  check: 'visibility',
};

export const undoLabelOf = (text: string, fact: string | null, action: UndoAction): string =>
  [text, fact, UNDO_ACTION_TEXT[action]].filter((piece) => piece !== null).join(' · ');
