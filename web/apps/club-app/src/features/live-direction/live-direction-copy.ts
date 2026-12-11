import { websiteAddressOf } from '@/lib/publish-copy';
import type { LiveDirectionEventState, LiveEveningPhase } from './schemas';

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
export const NEXT_EYEBROW = 'Als Nächstes';
export const STATUS_EYEBROW = 'Stand';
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

export const WAITING_HEAD = 'Wartende Benachrichtigungen';
export const WAITING_NONE = 'Keine';
export const WAITING_TITLES = {
  call: 'Aufstellen',
  orderChanged: 'Reihenfolge geändert',
} as const;
export const WAITING_SENDING = 'wird gesendet';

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

export const UPCOMING_EMPTY = 'Kein Auftritt mehr im Ablauf.';
export const ORDER_LIST_LABEL = 'Ablauf des Abends';
export const PLAYED_LIST_LABEL = 'Gelaufene Auftritte';
export const DRAG_LABEL = 'Ziehen zum Verschieben';
export const TAKE_OUT_LABEL = 'Herausnehmen';
export const ADD_LABEL = 'Hinzufügen';
export const UNDO_LABEL = 'Rückgängig';
export const OPEN_LABEL = 'Auftritt';
export const toTakenOutNotice = (name: string): string => `${name} herausgenommen`;
export const toAddedNotice = (name: string): string => `${name} hinzugefügt`;
export const toTakeOutLabel = (name: string): string => `${name} herausnehmen`;

export const FINDING_LABELS = {
  conflict: 'Konflikt',
  hint: 'Hinweis',
} as const;

export const MONITORS_HEAD = 'Monitore';
export const MONITORS_NONE = 'Kein Monitor verbunden';
export const MONITOR_CONNECT_LABEL = 'Monitor verbinden';
export const MONITOR_CODE_LABEL = 'Code vom Monitor';
export const MONITOR_PATH = '/live/monitor';
export const MONITOR_CODE_HINT = `Steht groß auf dem Monitor unter ${websiteAddressOf(MONITOR_PATH)}.`;
export const MONITOR_CONNECTED = 'Monitor verbunden';
export const MONITOR_REMOVE_LABEL = 'Monitor trennen';
export const MONITOR_REMOVED = 'Monitor getrennt';
export const MONITORS_NOT_LIVE = 'Monitore verbinden geht nur, solange der Abend läuft.';
export const toMonitorTitle = (index: number): string => `Monitor ${index + 1}`;
export const toMonitorRemoveLabel = (index: number): string =>
  `${toMonitorTitle(index)}: ${MONITOR_REMOVE_LABEL}`;

const CLOCK_FORMAT = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

export const toPairedMeta = (pairedAt: string): string =>
  `verbunden seit ${CLOCK_FORMAT.format(new Date(pairedAt))} Uhr`;

export const ADD_TITLE = 'Auftritt hinzufügen';
export const ADD_ACTS_HEAD = 'Auftritte';
export const ADD_POINTS_HEAD = 'Ablaufpunkte';
export const ADD_NONE_TITLE = 'Nichts mehr hinzuzufügen';
export const ADD_NONE_TEXT = 'Alle Auftritte dieses Abends stehen schon im Ablauf.';
export const ADD_NOT_LIVE_TITLE = 'Der Abend läuft nicht';
export const ADD_NOT_LIVE_TEXT = 'Hinzufügen geht nur, solange der Abend läuft.';

export const QR_TITLE = 'QR-Code drucken';
export const QR_CLUB_NAME = 'Furrscher Carnevals Club e.V.';
export const QR_SHEET_TITLE = 'Den Abend live verfolgen';
export const QR_PRINT_LABEL = 'Drucken';
export const QR_LIVE_PATH = '/live';

export const DESK_LABEL = 'Regie';
export const NOW_TAG = 'Jetzt';
export const ORDER_END = 'Ende des Ablaufs';
export const CALLS_HEAD = 'Aufstellen';
export const STAGE_EYEBROW = 'Jetzt auf der Bühne';
export const FIRST_EYEBROW = 'Als Erstes';
export const NOBODY_ON_STAGE = 'Noch kein Auftritt';
export const NOT_LIVE_TITLE = 'Noch nicht live';
export const NO_MORE_ACTS = 'Kein Auftritt mehr';
export const ENDED_BADGES = { live: 'Beendet', trial: 'Probelauf beendet' } as const;
export const MONITORS_CONNECT_SHORT = 'Verbinden';
export const REOPEN_EFFECT = 'Abend wieder öffnen';
export const NO_CALL_OPEN = 'Kein Aufruf offen';

export const EFFECT_HEADS = {
  running: 'Mit Weiter',
  idle: 'Mit dem Start',
  ended: 'Mit Zurück',
} as const;

export const CALL_TEXTS = {
  called: 'Aufstellen gerufen',
  sending: 'Aufstellen wird gesendet',
  atStart: 'Aufstellen beim Start',
  silent: 'Ruft niemanden',
  none: 'Kein Aufruf',
  withNext: 'Aufstellen mit Weiter',
} as const;

export const CALL_KICKERS = {
  called: 'Gerufen',
  sending: 'Wird gesendet',
  atStart: 'Beim Start',
  silent: 'Ruft niemanden',
  withNext: 'Mit Weiter',
  after: 'Danach',
} as const;

export const toWaitingCallText = (seconds: number): string => `Aufstellen in ${seconds} s`;
export const toWaitingKicker = (seconds: number): string => `In ${seconds} s`;
export const toPositionLabel = (position: number): string => `Auftritt ${position}`;
export const toProgressLabel = (position: number, count: number): string =>
  `Auftritt ${position} von ${count}`;
export const toActsMeta = (count: number): string =>
  count === 1 ? '1 Auftritt' : `${count} Auftritte`;
export const toDoneLabel = (count: number): string => `${count} gelaufen`;
export const toRestAfterLabel = (count: number): string => `noch ${count} danach`;
export const toOpenLabel = (count: number): string => `${count} offen`;
export const toStageEffect = (name: string): string => `Auf die Bühne: ${name}`;
export const toCallEffect = (groupName: string): string => `Aufstellen an ${groupName}`;
export const toSilentEffect = (name: string): string => `${name} ruft niemanden`;
export const toMonitorsFact = (count: number): string => {
  if (count === 0) {
    return 'kein Monitor';
  }

  return count === 1 ? '1 Monitor' : `${count} Monitore`;
};
export const toMonitorsStatus = (count: number): string => {
  if (count === 0) {
    return MONITORS_NONE;
  }

  return count === 1 ? '1 Monitor verbunden' : `${count} Monitore verbunden`;
};
