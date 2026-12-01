export const SETTINGS_TITLE = 'Einstellungen';
export const SETTINGS_LABEL = 'Einstellungen des Tanzes';
export const NAME_LABEL = 'Name';
export const NAME_SHEET_ID = 'rehearsal-settings-name';
export const NAME_SHEET_TITLE = 'Tanz umbenennen';
export const NAME_SAVE = 'Speichern';
export const SPREAD_SHEET_ID = 'rehearsal-settings-spread';
export const SPREAD_TITLE = 'Plätze verteilen';
export const SPREAD_LEAD = 'In Platz-Reihenfolge antippen';
export const SPREAD_FIRST = 'Verteilen';
export const SPREAD_AGAIN = 'Neu verteilen';
export const SPREAD_DONE = 'Plätze verteilt.';
export const SEATS_LABEL = 'Plätze';
export const UNSEATED_LABEL = 'Ohne Platz';
export const OPEN_SPOT = 'frei';
export const LEAD_META = 'Gruppenleitung';
export const EDITS_META = 'darf bearbeiten';
export const SEAT_SHEET_ID = 'rehearsal-settings-seat';
export const SWAP_WITH = 'Tauschen mit';
export const MAY_EDIT = 'Darf bearbeiten';
export const SEAT_CLOSE = 'Schließen';
export const UNDO_LABEL = 'Rückgängig';
export const UNDONE_MESSAGE = 'Rückgängig gemacht.';

const COUNT_SEPARATOR = ' · ';

export const seatsTitleOf = (count: number): string => `${SEATS_LABEL}${COUNT_SEPARATOR}${count}`;

export const unseatedTitleOf = (count: number): string =>
  `${UNSEATED_LABEL}${COUNT_SEPARATOR}${count}`;

export const seatTitleOf = (number: number | null, name: string): string =>
  number === null ? name : `Platz ${number} · ${name}`;

export const swapTargetAriaOf = (name: string, pickedName: string): string =>
  `${pickedName} mit ${name} tauschen`;

export const seatOpenAriaOf = (number: number | null, name: string): string =>
  `${seatTitleOf(number, name)} – tauschen und Rechte`;

export const swappedMessageOf = (first: string, second: string): string =>
  `Getauscht: ${first} ↔ ${second}`;

export const spreadActionOf = (count: number): string =>
  count === 1 ? '1 Platz verteilen' : `${count} Plätze verteilen`;
