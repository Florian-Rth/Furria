import { sessionShortLabelOf, sessionYearsLabelOf } from '@/lib/club';
import type { GroupDance } from './schemas';

const FACT_SEPARATOR = ' · ';

export const ROOMS_LABEL = 'Übungsraum';
export const BETA_BADGE = 'Beta';
export const EMPTY_ROOM_NAME = 'Noch leer';
export const START_ROOM_LABEL = 'Einrichten';
export const ANOTHER_DANCE_LABEL = 'Weiteren Tanz anlegen';
export const EARLIER_LABEL = 'Frühere Sessionen';
export const INFO_LABEL = 'Was ist der Übungsraum?';
export const RETRY_LABEL = 'Noch einmal';
export const ERROR_TITLE = 'ÜBUNGSRAUM NICHT GELADEN';

export const INFO_SHEET_ID = 'rehearsal-room-info';
export const INFO_SHEET_TITLE = 'Übungsraum';
export const INFO_OPEN_LABEL = 'Übungsraum öffnen';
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
export const INFO_NOTE = 'Der Übungsraum ist neu. Fehler und Wünsche gerne weitergeben.';

export const NAME_SHEET_ID = 'new-dance-name';
export const NAME_SHEET_TITLE = 'Neuer Tanz';
export const NAME_FIELD_LABEL = 'Name';
export const NAME_PLACEHOLDER = 'z. B. Gardemarsch';
export const NAME_CREATE_LABEL = 'Anlegen';
export const SPOTS_LIST_LABEL = 'Gruppenmitglieder in Platz-Reihenfolge';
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

export const toSpotLabel = (spot: number): string => `Platz ${spot}`;

export const toDanceInfoLabel = (danceName: string): string =>
  `${INFO_LABEL}${FACT_SEPARATOR}${danceName}`;

export const MORE_SHEET_ID = 'group-hub-more';
export const MORE_LABEL = 'Mehr';
export const DANCES_LABEL = 'Tänze';
export const DANCES_SHEET_ID = 'group-hub-dances';
export const DANCES_EMPTY = 'Noch kein Tanz.';
export const DANCE_ARCHIVED_HINT = 'archiviert';
export const RENAME_SHEET_ID = 'group-hub-dance-rename';
export const RENAME_SHEET_TITLE = 'Tanz umbenennen';
export const RENAME_SAVE_LABEL = 'Speichern';

export const toDanceListFact = (dance: GroupDance): string =>
  [`Session ${sessionYearsLabelOf(dance.sessionYear)}`, stepFactOf(dance.stepCount)].join(
    FACT_SEPARATOR,
  );

export const toRenameAriaLabel = (danceName: string): string => `${danceName} umbenennen`;

export const toArchiveAriaLabel = (danceName: string): string => `${danceName} archivieren`;

export const toRestoreAriaLabel = (danceName: string): string => `${danceName} wiederherstellen`;
