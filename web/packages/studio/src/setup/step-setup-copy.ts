export const SETUP_SURE = 'Wirklich löschen';
export const uploadMetaOf = (share: number): string => `Lädt hoch · ${Math.round(share * 100)} %`;
export const SETUP_PART_NAME = 'Name des Teils';
export const SETUP_PART_NEW = 'Neuer Teil ab hier';
export const SETUP_PART_DISSOLVE = 'Teil auflösen';
export const SETUP_PART_MIDDLE = 'Nur der erste oder letzte Schritt eines Teils kann hinaus.';
export const joinPartOf = (name: string): string => `Zu „${name}“`;
export const leavePartOf = (name: string): string => `Aus „${name}“ nehmen`;

export const STEP_LIST_LIST = 'Schritte in der Reihenfolge der Musik';
export const STEP_LIST_PART_EYEBROW = 'Teil';
export const stepListPartMetaOf = (first: number, last: number, count: number): string =>
  first === last ? `Schritt ${first}` : `Schritt ${first}–${last} · ${count} Schritte`;
export const stepListPartLabelOf = (name: string): string => `Teil ${name}: bearbeiten`;
export const STEP_LIST_LOOSE = 'Schritte ohne Teil';
export const stepListRowLabelOf = (number: number, name: string): string =>
  `Schritt ${number}, ${name}: auswählen`;
export const stepListRowMetaOf = (clock: string, length: string): string => `${clock} · ${length}`;
export const STEP_LIST_NO_FORMATION = 'ohne Aufstellung';
export const stepListPairLabelOf = (number: number): string =>
  `Aufstellung von Schritt ${number}: Anfang und Ende`;
export const STEP_LIST_DETAIL = 'Schritt bearbeiten';
export const STEP_LIST_NAME = 'Name';
export const STEP_LIST_GROUP_STEP = 'Schritt';
export const STEP_LIST_GROUP_PART = 'Teil';
export const STEP_LIST_SPLIT = 'Teilen';
export const STEP_LIST_SPLIT_LABEL = 'Schritt an der Abspielposition oder in der Mitte teilen';
export const STEP_LIST_MERGE = 'Mit nächstem zusammenlegen';
export const STEP_LIST_DELETE = 'Löschen';
export const STEP_LIST_DELETE_NOTE = 'Die Zeit geht an den Schritt davor.';
export const STEP_LIST_LOOP = 'Wiederholen';
export const STEP_LIST_ADD = 'Schritt hinzufügen';
export const STEP_LIST_ADD_LABEL = 'Neuen Schritt an der Abspielposition beginnen lassen';
export const STEP_LIST_PART_DETAIL = 'Teil bearbeiten';
export const STEP_LIST_PART_LOOP = 'Teil wiederholen';
export const STEP_LIST_EMPTY = 'Noch keine Schritte.';
export const stepGroupKeyOf = (partId: number): string => `part-${partId}`;
export const secondsLengthOf = (seconds: number): string =>
  `${seconds.toFixed(1).replace('.', ',')} s`;
