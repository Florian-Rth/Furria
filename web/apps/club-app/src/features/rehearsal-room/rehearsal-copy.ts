import type { TimelineRange } from '@furria/studio/music-timeline';
import type { StepEights } from '@furria/studio/rehearsal-model';
import { WALK_COUNTS } from '@furria/studio/step-walks';
import { rangeTextOf } from '@furria/studio/timeline-step-copy';
import type { AttendanceAnswer } from '@/features/attendance/schemas';
import { sessionYearsLabelOf } from '@/lib/club';
import { countsTextOf, secondsTextOf } from './walk-copy';
import type { WalkSpan } from './walk-span';

const TIME_ZONE = 'Europe/Berlin';

const WEEKDAY_DATE = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  timeZone: TIME_ZONE,
});

const CLOCK = new Intl.DateTimeFormat('de-DE', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

export const LANDING_LABEL = 'Übungsraum';
export const EDIT_LABEL = 'Bearbeiten';
export const PRACTICE_LABEL = 'Üben';
export const NO_MUSIC_HINT = 'Noch keine Musik';
export const GROUP_ONLY_HINT = 'Nur für die Gruppe';
export const NO_PLACE = 'Noch kein Platz';
export const OPEN_DATE = 'Noch offen';
export const PAST_DATE = 'Vorbei';
export const NO_TRAINING_DATE = 'Kein Termin';
export const NOT_IN_RUNNING_ORDER = 'Nicht im Ablauf';
export const SEASON_ENDED = 'Session beendet';
export const NO_STEPS_FACT = 'Noch keine';
export const ADD_MUSIC_LABEL = 'Musik hinzufügen';
export const TRAINING_EYEBROW = 'Training';
export const APPEARANCE_EYEBROW = 'Auftritt';
export const STEPS_TITLE = 'Schritte';
export const STEPS_LABEL = 'Schritte nach Teilen';
export const LOOP_LABEL = 'Aufstellung';
export const LOOP_TOGGLE = 'Aufstellungen abspielen';
export const NO_FORMATION = 'Noch keine Aufstellung';
export const LOOSE_PART = 'Ohne Teil';
export const LATEST_TAG = 'Zuletzt';
export const OWN_MOVES = 'du läufst';
export const OWN_SWITCHES = 'du wechselst';
export const NO_STEPS = 'Noch keine Schritte';
export const MAKE_STEPS = 'Schritte anlegen';
export const PRACTISE_FROM_HERE = 'Ab hier üben';
export const PREVIOUS_STEP = 'Vorheriger Schritt';
export const NEXT_STEP = 'Nächster Schritt';
export const SHOW_STAGE = 'Bühne groß zeigen';
export const SHOW_VIDEO = 'Video groß zeigen';
export const AUDIENCE = 'Publikum';
export const CLOSE_LABEL = 'Schließen';
export const STEP_SHEET_LABEL = 'Schritt';
export const YOU_STAY = 'Du bleibst auf deinem Platz';

const ANSWER_LABELS: Record<AttendanceAnswer, string> = {
  yes: 'Bin da',
  maybe: 'Vielleicht',
  no: 'Kann nicht',
};

export const OWED_ANSWER = 'Antworten';

export const answerLabelOf = (answer: AttendanceAnswer): string => ANSWER_LABELS[answer];

export const weekdayDateOf = (iso: string): string =>
  WEEKDAY_DATE.format(new Date(iso)).replace(',', '');

export const clockTimeOf = (iso: string): string => CLOCK.format(new Date(iso));

export const spotTextOf = (number: number): string => `Platz ${number}`;

export const resumeTextOf = (number: number): string => `ab Schritt ${number}`;

export const runningNumberOf = (position: number): string => `Nr. ${position}`;

export const seasonTitleOf = (name: string, sessionYear: number): string =>
  `${name} · ${sessionYearsLabelOf(sessionYear)}`;

const countedOf = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

export const stepsFactOf = (steps: number, videos: number): string =>
  [String(steps), videos === 0 ? null : countedOf(videos, 'Video', 'Videos')]
    .filter((piece) => piece !== null)
    .join(' · ');

export const stageLabelOf = (
  frame: number,
  frames: number,
  place: number | null,
  practisable: boolean,
): string =>
  [`${LOOP_LABEL} ${frame + 1} von ${frames}`, place === null ? null : `dein Platz ${place}`]
    .filter((piece) => piece !== null)
    .join(', ') + (practisable ? ' – Üben ab hier' : '');

export const eightsTextOf = (counts: StepEights | null): string => {
  if (counts === null) {
    return '';
  }
  if (counts.eights === 0) {
    return countsTextOf(counts.rest);
  }

  return counts.rest === 0 ? `${counts.eights}×8` : `${counts.eights}×8+${counts.rest}`;
};

export const gapTextOf = (range: TimelineRange): string =>
  `${rangeTextOf(range)} · noch ohne Schritt`;

export const stepContextOf = (
  partName: string | null,
  counts: StepEights | null,
  range: TimelineRange,
): string =>
  [partName, eightsTextOf(counts), rangeTextOf(range)]
    .filter((piece) => piece !== null && piece !== '')
    .join(' · ');

const lastCountsTextOf = (count: number): string =>
  count === 1 ? 'in der letzten Zählzeit' : `in den letzten ${count} Zählzeiten`;

const intoTextOf = (number: number | null): string =>
  number === null ? 'zum Schluss' : `zu Schritt ${number}`;

const beforeTextOf = (number: number | null): string =>
  number === null ? 'vor dem Schluss' : `vor Schritt ${number}`;

const walkTimeTextOf = (span: WalkSpan, number: number | null): string => {
  switch (span.kind) {
    case 'eight':
      if (span.last === WALK_COUNTS) {
        return `${lastCountsTextOf(span.last - span.first + 1)} ${intoTextOf(number)}`;
      }

      return span.first === span.last
        ? `auf Zählzeit ${span.first} ${beforeTextOf(number)}`
        : `auf Zählzeit ${span.first}–${span.last} ${beforeTextOf(number)}`;
    case 'counts':
      return span.early === 0
        ? `${lastCountsTextOf(span.length)} ${intoTextOf(number)}`
        : `${countsTextOf(span.length)}, bis ${countsTextOf(span.early)} ${beforeTextOf(number)}`;
    case 'seconds':
      return span.early === 0
        ? `in den letzten ${secondsTextOf(span.length)} ${intoTextOf(number)}`
        : `${secondsTextOf(span.length)}, bis ${secondsTextOf(span.early)} ${beforeTextOf(number)}`;
  }
};

export const youWalkTextOf = (span: WalkSpan, number: number | null): string =>
  `Du läufst ${walkTimeTextOf(span, number)}`;

export const youSwitchTextOf = (number: number | null): string =>
  number === null
    ? 'Zum Schluss wechselst du den Platz'
    : `Zu Schritt ${number} wechselst du den Platz`;
