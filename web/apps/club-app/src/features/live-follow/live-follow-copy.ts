export const FOLLOW_FAILED_MESSAGE = 'Der Abend konnte nicht geladen werden.';
export const FOLLOW_MISSING_MESSAGE = 'Diesen Abend gibt es nicht';
export const FOLLOW_MISSING_TEXT = 'Er wurde gelöscht oder du siehst ihn nicht.';
export const RETRY_LABEL = 'Erneut versuchen';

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

export const LIVE_LINK_LABEL = 'Live verfolgen';

export const LIVE_SHEET_ID = 'live';
export const LIVE_SHEET_CLOSE_LABEL = 'Live-Ablauf schließen';
export const TO_DIRECTION_LABEL = 'Zur Regie';
export const BAR_CALL_LINE = 'Ihr seid als Nächstes dran';
export const BAR_OPEN_LABEL = 'Ablauf öffnen';
export const toBarCallTitle = (act: string): string => `Aufstellen: ${act}`;
export const toBarNextLine = (act: string): string => `Als Nächstes: ${act}`;
export const BAR_LAST_LINE = 'Danach: Ende des Abends';
