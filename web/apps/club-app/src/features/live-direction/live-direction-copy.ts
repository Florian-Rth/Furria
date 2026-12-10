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

export const UPCOMING_EMPTY = 'Kein Auftritt mehr im Ablauf.';
export const ORDER_LIST_LABEL = 'Ablauf des Abends';
export const PLAYED_LIST_LABEL = 'Gelaufene Auftritte';
export const ON_STAGE_FACT = 'Auf der Bühne';
export const NEXT_FACT = 'Als Nächstes';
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
