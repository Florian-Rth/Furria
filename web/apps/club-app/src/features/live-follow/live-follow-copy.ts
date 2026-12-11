export const FOLLOW_FALLBACK_TITLE = 'Live';
export const FOLLOW_FAILED_MESSAGE = 'Der Abend konnte nicht geladen werden.';
export const FOLLOW_MISSING_MESSAGE = 'Diesen Abend gibt es nicht';
export const FOLLOW_MISSING_TEXT = 'Er wurde gelöscht oder du siehst ihn nicht.';
export const RETRY_LABEL = 'Erneut versuchen';

export const OWN_STATUS = {
  call: 'Aufstellen',
  onStage: 'Auf der Bühne',
  done: 'Gelaufen',
  notPlayed: 'Nicht gelaufen',
} as const;
export const OWN_CHIP = 'Dein Auftritt';

export const FOLLOW_LABEL = 'Live-Ablauf';
export const MAP_LABEL = 'Ablauf des Abends';
export const END_LABEL = 'Ende des Abends';

export const BADGES = {
  live: 'Live',
  trial: 'Probelauf',
  idle: 'Nicht live',
  ended: 'Beendet',
  trialEnded: 'Probelauf beendet',
} as const;

export const toUntilKicker = (count: number): string =>
  count === 1 ? 'Auftritt bis' : 'Auftritte bis';
export const FIRST_KICKER = 'Als Erstes';
export const OWN_STAGE_KICKER = 'Dein Auftritt läuft';
export const NEXT_KICKER = 'Als Nächstes';
export const LAST_KICKER = 'Zum Schluss';
export const toPlayedKicker = (total: number): string => `von ${total} gelaufen`;
export const toUntilLabel = (count: number, title: string): string =>
  count === 1 ? `Noch 1 Auftritt bis ${title}` : `Noch ${count} Auftritte bis ${title}`;
export const toPlaceMeta = (number: number, total: number): string =>
  `Auftritt ${number} von ${total}`;
export const ENDED_TITLE = 'Abend beendet';
export const TRIAL_ENDED_TITLE = 'Probelauf beendet';
export const ENDED_EARLY_META = 'Vorzeitig beendet';
export const toLastMeta = (title: string): string => `Zuletzt: ${title}`;
export const NO_ORDER_TITLE = 'Noch kein Ablauf';
export const NO_ORDER_KICKER = 'Auftritte';

export const STAGE_EYEBROW = 'Jetzt auf der Bühne';
export const OWN_STAGE_EYEBROW = 'Dein Auftritt · läuft';
export const NEXT_META = 'Als Nächstes';
export const NOT_PLAYED_META = 'Nicht gelaufen';

export const DOCK = {
  callEyebrow: 'Aufruf',
  callTitle: 'Aufstellen',
  callLine: 'Ihr seid als Nächstes dran',
  waitEyebrow: 'Aufstellen',
  firstTitle: 'zu Beginn des Abends',
  afterEyebrow: 'Danach für dich',
  noMoreTitle: 'Keine weiteren Auftritte heute',
  ownEyebrow: 'Deine Auftritte',
  allDoneTitle: 'Alle Auftritte gelaufen',
  notPlayedTitle: 'Nicht mehr gelaufen',
  noneTitle: 'Kein eigener Auftritt an diesem Abend',
} as const;
export const toWaitTitle = (before: string): string => `wenn ${before} beginnt`;
export const toAheadLine = (count: number): string =>
  count === 1 ? 'Noch 1 Auftritt davor' : `Noch ${count} Auftritte davor`;
export const toPlaceLine = (number: number): string => `An ${number}. Stelle im Ablauf`;
export const LIVE_LINK_LABEL = 'Live verfolgen';
