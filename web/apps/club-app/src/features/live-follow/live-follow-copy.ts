export const FOLLOW_FALLBACK_TITLE = 'Live';
export const FOLLOW_FAILED_MESSAGE = 'Der Abend konnte nicht geladen werden.';
export const FOLLOW_MISSING_MESSAGE = 'Diesen Abend gibt es nicht';
export const FOLLOW_MISSING_TEXT = 'Er wurde gelöscht oder du siehst ihn nicht.';
export const RETRY_LABEL = 'Erneut versuchen';

export const OWN_HEAD = 'Deine Auftritte';
export const OWN_STATUS = {
  call: 'Aufstellen',
  onStage: 'Auf der Bühne',
  done: 'Gelaufen',
  notPlayed: 'Nicht gelaufen',
} as const;
export const toAheadStatus = (count: number): string =>
  count === 1 ? 'Noch 1 Auftritt davor' : `Noch ${count} Auftritte davor`;
export const toPlaceStatus = (number: number): string => `An ${number}. Stelle`;

export const ORDER_HEAD = 'Ablauf';
export const ORDER_LIST_LABEL = 'Ablauf des Abends';
export const ORDER_EMPTY = 'Für diesen Abend steht noch kein Ablauf.';
export const ROW_LABEL = 'Auftritt';
export const OWN_CHIP = 'Dein Auftritt';
export const ON_STAGE_FACT = 'Auf der Bühne';
export const NEXT_FACT = 'Als Nächstes';

export const LIVE_LINK_LABEL = 'Live verfolgen';
