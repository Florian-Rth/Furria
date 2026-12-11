import type { LivePhase } from './schemas';

export const LIVE_PAGE_TITLE = 'Live';
export const LIVE_LOADING = 'Der Abend wird geladen …';
export const LIVE_SELF_UPDATING = 'Aktualisiert sich selbst';
export const LIVE_RECONNECTING = 'Verbindung unterbrochen — wird neu aufgebaut …';
export const LIVE_UNAVAILABLE_TITLE = 'DER LIVE-STAND KLEMMT GERADE.';
export const LIVE_UNAVAILABLE_TEXT =
  'Gleich noch einmal versuchen — meistens ist er dann wieder da.';
export const LIVE_RETRY = 'Erneut versuchen';
export const TRIAL_MARK = 'Probelauf';

export const BADGES = {
  live: 'Live',
  trial: 'Probelauf',
  waiting: 'Noch nicht live',
  ended: 'Beendet',
} as const;

export const FOCUS_EYEBROWS: Record<LivePhase | 'waiting', string> = {
  waiting: 'Als Erstes',
  beforeFirst: 'Als Erstes',
  onStage: 'Jetzt',
  finished: 'Ende des Abends',
  endedEarly: 'Live beendet',
};

export const NEXT_EYEBROW = 'Als Nächstes';
export const AFTER_EYEBROW = 'Danach';
export const LAST_ON_STAGE = 'Zuletzt auf der Bühne';
export const END_OF_EVENING = 'Ende des Abends';
export const NOTHING_PLACED = 'Noch kein Auftritt im Ablauf';
export const NOTHING_PLAYED = 'Kein Auftritt gelaufen';
export const NO_GROUP_META = 'Programmpunkt';
export const ORDER_HEAD = 'Ablauf';
export const ORDER_LIST_LABEL = 'Ablauf des Abends';
export const ORDER_EMPTY = 'Für diesen Abend steht noch kein Ablauf.';
export const NONE_DONE = 'Bisher: noch kein Auftritt';
export const DONE_LEAD = 'Bisher:';
export const COMING_EVENTS_HEAD = 'Nächste Veranstaltungen';
export const COMING_EVENTS_NONE = 'Keine weiteren Termine';
export const COMING_EVENTS_LOADING = 'Termine werden geladen …';

export const toActCount = (count: number): string =>
  count === 1 ? '1 Auftritt' : `${count} Auftritte`;
export const toPlayedMeta = (played: number, count: number): string =>
  `${played} von ${count} gelaufen`;
export const toPosition = (position: number, count: number): string =>
  `Auftritt ${position} von ${count}`;
export const toNumberRange = (first: number, last: number): string =>
  first === last ? String(first) : `${first}–${last}`;

export const MONITOR_PAGE_TITLE = 'Bühnenmonitor';
export const MONITOR_CONNECTING = 'Verbindung wird aufgebaut …';
export const MONITOR_PAIRING_EYEBROW = 'Bühnenmonitor';
export const MONITOR_PAIRING_HINT = 'In der Live-Regie unter Monitore diesen Code eingeben.';
export const MONITOR_CALLS_HEAD = 'Aufrufe';
export const MONITOR_CALL_EYEBROW = 'Aufstellen';
export const MONITOR_NO_CALL = 'Kein Aufruf';
export const MONITOR_NEXT_CALL_EYEBROW = 'Nächster Aufruf';
export const MONITOR_NO_NEXT_CALL = 'Keiner mehr';
export const MONITOR_STAGE_CLEAR = 'Bühne frei';
export const MONITOR_CONNECTED = 'Monitor · verbunden';
export const MONITOR_DISCONNECTED = 'Monitor · Verbindung unterbrochen';
export const MONITOR_NEXT_LEAD = 'Als Nächstes:';
export const MONITOR_AFTER_LEAD = 'danach';

export const toCallMeta = (meta: string): string => `${meta} · als Nächstes`;
export const toNextCallText = (name: string): string => `Aufstellen · ${name}`;
export const toNextCallWhen = (name: string): string => `wenn ${name} beginnt`;
