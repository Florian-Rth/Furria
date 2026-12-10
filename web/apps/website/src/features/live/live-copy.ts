import type { LivePhase } from './schemas';

export const LIVE_PAGE_TITLE = 'Live';
export const LIVE_EYEBROW = 'Live aus dem Saal';
export const LIVE_LOADING = 'Der Abend wird geladen …';
export const LIVE_RECONNECTING = 'Verbindung unterbrochen — der Stand wird gleich wieder aktuell.';
export const LIVE_EVENT_LINK = 'Zur Veranstaltung';
export const LIVE_UNAVAILABLE_TITLE = 'DER LIVE-STAND KLEMMT GERADE.';
export const LIVE_UNAVAILABLE_TEXT =
  'Gleich noch einmal versuchen — meistens ist er dann wieder da.';
export const LIVE_RETRY = 'Erneut versuchen';

export const BADGES = {
  live: 'Live',
  waiting: 'Noch nicht live',
  ended: 'Beendet',
} as const;

export const PHASE_EYEBROWS: Record<LivePhase, string> = {
  beforeFirst: 'Als Erstes',
  onStage: 'Jetzt auf der Bühne',
  finished: 'Ende des Abends',
  endedEarly: 'Live beendet',
};

export const FIRST_EYEBROW = 'Als Erstes';
export const NEXT_EYEBROW = 'Als Nächstes';
export const AFTER_EYEBROW = 'Danach';
export const LAST_EYEBROW = 'Zuletzt auf der Bühne';
export const STATUS_EYEBROW = 'Stand';
export const END_OF_EVENING = 'Ende des Abends';
export const NOTHING_PLACED = 'Noch kein Auftritt im Ablauf';
export const NOTHING_PLAYED = 'Kein Auftritt gelaufen';
export const NO_GROUP_META = 'Programmpunkt';

export const toActCountMeta = (count: number): string =>
  count === 1 ? '1 Auftritt im Ablauf' : `${count} Auftritte im Ablauf`;
export const toPlayedMeta = (played: number, count: number): string =>
  `${played} von ${count} gelaufen`;

export const ORDER_HEAD = 'Ablauf';
export const ORDER_LIST_LABEL = 'Ablauf des Abends';
export const ORDER_FACTS = {
  done: 'Gelaufen',
  onStage: 'Auf der Bühne',
  next: 'Als Nächstes',
  coming: null,
} as const;

export const MONITOR_PAGE_TITLE = 'Bühnenmonitor';
export const MONITOR_CONNECTING = 'Verbindung wird aufgebaut …';
export const MONITOR_PAIRING_EYEBROW = 'Bühnenmonitor';
export const MONITOR_PAIRING_HINT = 'In der Live-Regie unter Monitore diesen Code eingeben.';
export const MONITOR_CALL_EYEBROW = 'Aufstellen';
export const MONITOR_UPCOMING_EYEBROW = 'Danach';
export const MONITOR_STAGE_CLEAR = 'Bühne frei!';
export const MONITOR_NO_CALL = 'Niemand';
export const ORDER_ROW_LABEL = 'Auftritt';
export const ORDER_EMPTY = 'Für diesen Abend steht noch kein Ablauf.';
