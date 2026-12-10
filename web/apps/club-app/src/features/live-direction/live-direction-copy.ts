import type { LiveDirectionEventState, LiveEveningPhase, LiveLineState } from './schemas';

export const LIST_HEADS = {
  live: 'Jetzt live',
  coming: 'Demnächst',
  past: 'Vergangen',
} as const;

export const NO_EVENTS_TITLE = 'Keine Veranstaltungen';
export const NO_EVENTS_TEXT = 'Sobald eine Veranstaltung angelegt ist, steht sie hier.';
export const LIST_FAILED_MESSAGE = 'Die Veranstaltungen konnten nicht geladen werden.';
export const EVENING_FAILED_MESSAGE = 'Der Abend konnte nicht geladen werden.';
export const EVENING_MISSING_MESSAGE = 'Diese Veranstaltung gibt es nicht mehr.';
export const EVENING_MISSING_TEXT = 'Wähle in der Live-Regie eine andere Veranstaltung.';
export const RETRY_LABEL = 'Erneut versuchen';

export const EVENT_STATE_LABELS: Record<LiveDirectionEventState, string> = {
  live: 'Live',
  trialLive: 'Probelauf läuft',
  canGoLive: 'Bereit',
  trialOnly: 'Nur Probelauf',
  noOrder: 'Noch kein Ablauf',
  cancelled: 'Abgesagt',
};

export const START_REFUSALS: Partial<Record<LiveDirectionEventState, string>> = {
  trialOnly: 'Eine Veranstaltung in Vorbereitung läuft nur als Probelauf.',
  noOrder: 'Noch kein Ablauf.',
  cancelled: 'Diese Veranstaltung ist abgesagt.',
};

export const LIVE_START_LABEL = 'Live starten';
export const TRIAL_START_LABEL = 'Probelauf';
export const NEXT_LABEL = 'Weiter';
export const FINISH_LABEL = 'Ende des Abends';
export const BACK_LABEL = 'Zurück';
export const END_LABEL = 'Live beenden';

export const BADGES = {
  live: 'Live',
  trial: 'Probelauf',
  idle: 'Nicht live',
  ended: 'Beendet',
} as const;

export const PHASE_EYEBROWS: Record<LiveEveningPhase, string> = {
  beforeFirst: 'Als Erstes',
  onStage: 'Jetzt auf der Bühne',
  finished: 'Ende des Abends',
  endedEarly: 'Live beendet',
};
export const IDLE_EYEBROW = 'Noch nicht live';
export const NEXT_EYEBROW = 'Als Nächstes';
export const STATUS_EYEBROW = 'Stand';
export const AFTER_FIRST_EYEBROW = 'Danach';
export const END_OF_EVENING = 'Ende des Abends';
export const NOTHING_PLACED = 'Kein Auftritt im Ablauf';
export const NOTHING_PLAYED = 'Kein Auftritt gelaufen';
export const LAST_ON_STAGE_EYEBROW = 'Zuletzt auf der Bühne';
export const NO_GROUP_META = 'Ablaufpunkt';

export const toActCountMeta = (count: number): string =>
  count === 1 ? '1 Auftritt im Ablauf' : `${count} Auftritte im Ablauf`;

export const toPlayedMeta = (played: number, count: number): string =>
  `${played} von ${count} gelaufen`;

export const ORDER_HEAD = 'Ablauf';
export const LINE_ASIDES: Record<LiveLineState, string | null> = {
  done: 'Gelaufen',
  onStage: 'Bühne',
  next: 'Als Nächstes',
  coming: null,
};

export const WAITING_HEAD = 'Wartende Benachrichtigungen';
export const WAITING_NONE = 'Keine';
export const WAITING_TITLES = {
  call: 'Aufstellen',
  orderChanged: 'Reihenfolge geändert',
} as const;
export const WAITING_SENDING = 'wird gesendet';
export const toWaitingMeta = (seconds: number): string => `in ${seconds} s`;

export const END_DIALOG = {
  eyebrow: 'Live-Regie',
  question: 'Live beenden?',
  explanation: 'Nicht gelaufene Auftritte bleiben offen. Mit „Zurück“ öffnest du den Abend wieder.',
  played: 'Gelaufen',
  confirm: 'Live beenden',
  cancel: 'Abbrechen',
  close: 'Schließen',
} as const;

const EVENT_DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export const toEventDayLabel = (startsAt: string): string =>
  EVENT_DAY_FORMAT.format(new Date(startsAt));
