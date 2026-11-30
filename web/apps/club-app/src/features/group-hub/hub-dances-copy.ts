import { sessionShortLabelOf, sessionYearsLabelOf } from '@/lib/club';
import type { GroupDance } from './schemas';

const FACT_SEPARATOR = ' · ';

export const ROOMS_LABEL = 'Probenraum';
export const BETA_BADGE = 'Beta';
export const EMPTY_ROOM_NAME = 'Noch leer';
export const NEW_DANCE_LABEL = 'Neu anlegen';
export const ANOTHER_DANCE_LABEL = 'Weiteren Tanz anlegen';
export const EARLIER_LABEL = 'Frühere Sessionen';
export const INFO_LABEL = 'Was ist der Probenraum?';
export const RETRY_LABEL = 'Noch einmal';
export const ERROR_TITLE = 'PROBENRAUM NICHT GELADEN';

export const INFO_SHEET_ID = 'probenraum-info';
export const INFO_SHEET_TITLE = 'Probenraum';
export const INFO_OPEN_LABEL = 'Probenraum öffnen';
export const INFO_POINTS = {
  music: {
    title: 'Musik in Schritten',
    text: 'Eure Musik, in Schritte aufgeteilt – zu jedem Schritt das Trainervideo.',
  },
  spot: {
    title: 'Dein Platz',
    text: 'Wo du in jeder Aufstellung stehst und wohin du als Nächstes läufst.',
  },
  practice: {
    title: 'Üben',
    text: 'Schritt für Schritt mit Musik und Video – im Training und zu Hause.',
  },
} as const;
export const INFO_NOTE = 'Der Probenraum ist neu. Fehler und Wünsche bitte an euren Gruppen-Admin.';

export const NAME_SHEET_ID = 'new-dance-name';
export const NAME_SHEET_TITLE = 'Neuer Tanz';
export const NAME_FIELD_LABEL = 'Name';
export const NAME_PLACEHOLDER = 'z. B. Gardemarsch';
export const NAME_NEXT_LABEL = 'Weiter';
export const SPOTS_SHEET_ID = 'new-dance-spots';
export const SPOTS_SHEET_TITLE = 'Wer tanzt mit?';
export const SPOTS_LIST_LABEL = 'Gruppenmitglieder in Platz-Reihenfolge';
export const SPOTS_LATER_LABEL = 'Später';
export const SPOTS_NO_MEMBERS = 'Die Gruppe hat noch keine Mitglieder.';
export const SHEET_CLOSE = 'Schließen';

export const toRoomEyebrow = (sessionYear: number, relevantSessionYear: number): string =>
  sessionYear === relevantSessionYear
    ? ROOMS_LABEL
    : `${ROOMS_LABEL}${FACT_SEPARATOR}${sessionShortLabelOf(sessionYear)}`;

export const toPastEyebrow = (dance: GroupDance): string =>
  dance.archived
    ? `${sessionShortLabelOf(dance.sessionYear)}${FACT_SEPARATOR}archiviert`
    : sessionShortLabelOf(dance.sessionYear);

const spotFactOf = (spot: number | null): string[] => (spot === null ? [] : [`Platz ${spot}`]);

const stepFactOf = (count: number): string => {
  if (count === 0) {
    return 'noch keine Schritte';
  }

  return count === 1 ? '1 Schritt' : `${count} Schritte`;
};

const videoFactOf = (count: number): string[] => {
  if (count === 0) {
    return [];
  }

  return [count === 1 ? '1 Video' : `${count} Videos`];
};

export const toRoomFact = (dance: GroupDance): string =>
  [
    ...spotFactOf(dance.viewerSpot),
    stepFactOf(dance.stepCount),
    ...videoFactOf(dance.videoCount),
  ].join(FACT_SEPARATOR);

export const toPastFact = (dance: GroupDance): string =>
  [...spotFactOf(dance.viewerSpot), stepFactOf(dance.stepCount)].join(FACT_SEPARATOR);

export const toNameSheetLead = (groupName: string, sessionYear: number): string =>
  `${groupName}${FACT_SEPARATOR}Session ${sessionYearsLabelOf(sessionYear)}`;

export const toSpotsSheetLead = (danceName: string): string =>
  `${danceName}${FACT_SEPARATOR}in Platz-Reihenfolge antippen`;

export const toSpotLabel = (spot: number): string => `Platz ${spot}`;

export const toCreateLabel = (holders: number): string =>
  holders === 0 ? 'Anlegen' : `Anlegen${FACT_SEPARATOR}${holders}`;

export const toDanceInfoLabel = (danceName: string): string =>
  `${INFO_LABEL}${FACT_SEPARATOR}${danceName}`;
