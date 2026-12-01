import type { Strength } from '@/features/running-order/schemas';
import type { SpreadChoice } from './schemas';

export const ACT_KINDS_TITLE = 'Arten';
export const NEW_ACT_KIND_LABEL = 'Neue Art';
export const CREATE_TITLE = 'Art hinzufügen';
export const EDIT_TITLE = 'Art bearbeiten';
export const ADD_LABEL = 'Hinzufügen';
export const SAVE_LABEL = 'Speichern';
export const KIND_SECTION_TITLE = 'Art';
export const NAME_LABEL = 'Name';
export const MIRRORED_NAME_NOTE = 'Heißt wie ihre Gruppenart.';
export const SPREAD_SECTION_TITLE = 'Nicht hintereinander';
export const SPREAD_FIELD_LABEL = 'Zwei Auftritte dieser Art nicht hintereinander';
export const FROM_GROUP_KINDS_TITLE = 'Aus Gruppenarten';
export const OWN_KINDS_TITLE = 'Eigene Arten';
export const ARCHIVED_KINDS_TITLE = 'Archiv';
export const NO_GROUP_KINDS_NOTE = 'Keine Gruppenarten.';
export const NO_OWN_KINDS_NOTE = 'Keine eigenen Arten.';
export const FROM_GROUP_KIND_META = 'aus Gruppenart';
export const OWN_KIND_META = 'eigene Art';
export const RESTORE_LABEL = 'Zurückholen';
export const ARCHIVE_LABEL = 'Art archivieren';
export const ARCHIVE_EYEBROW = 'Art archivieren';
export const ARCHIVE_EXPLANATION =
  'Ablaufpunkte dieser Art behalten sie. Neue Ablaufpunkte bekommen sie nicht mehr.';
export const CANCEL_LABEL = 'Abbrechen';
export const CLOSE_LABEL = 'Schließen';
export const LOADING_LABEL = 'Arten werden geladen';
export const RETRY_LABEL = 'Erneut laden';
export const NOT_FOUND_TITLE = 'NICHT MEHR DA';
export const NOT_FOUND_DESCRIPTION = 'Diese Art gibt es nicht mehr.';
export const KIND_FACT_LABEL = 'Art';

const SPREAD_CHOICE_LABELS: Record<SpreadChoice, string> = {
  off: 'Aus',
  prefer: 'Möglichst',
  must: 'Muss',
};

export const toSpreadChoiceLabel = (choice: SpreadChoice): string => SPREAD_CHOICE_LABELS[choice];

const SPREAD_HINTS: Record<Strength, string> = {
  must: 'Muss getrennt',
  prefer: 'Möglichst getrennt',
};

export const toSpreadHint = (spread: Strength | null): string | undefined =>
  spread === null ? undefined : SPREAD_HINTS[spread];

export const toArchiveQuestion = (name: string): string => `„${name}“ archivieren?`;

export const toActKindCreatedMessage = (name: string): string => `Art „${name}“ hinzugefügt.`;

export const toActKindSavedMessage = (name: string): string => `Art „${name}“ gespeichert.`;

export const toActKindArchivedMessage = (name: string): string => `Art „${name}“ archiviert.`;

export const toActKindRestoredMessage = (name: string): string => `Art „${name}“ ist zurück.`;

export const toRestoreAriaLabel = (name: string): string => `${name} ${RESTORE_LABEL}`;
