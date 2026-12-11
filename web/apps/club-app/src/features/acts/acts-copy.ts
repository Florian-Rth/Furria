import type { KkIconName } from '@furria/ui/KkIcon';
import type { ActWishKind, Strength } from '@/features/running-order/schemas';
import { sessionYearsLabelOf } from '@/lib/club';
import type { NameIssue } from './act-editor';
import type { ActsFilter, ActsSetFilter } from './schemas';

export const ACTS_TITLE = 'Sessionsauftritte';
export const NEW_ACT_LABEL = 'Neuer Sessionsauftritt';
export const NEW_ACT_TITLE = 'Neuer Sessionsauftritt';
export const SEARCH_PLACEHOLDER = 'Sessionsauftritt, Gruppe oder Person';
export const LOADING_LABEL = 'Sessionsauftritte werden geladen';
export const RETRY_LABEL = 'Erneut laden';
export const LIST_LABEL = 'Sessionsauftritte nach Gruppen';
export const POINTS_TITLE = 'Ablaufpunkte';
export const NO_ACT_YET_NOTE = 'noch kein Sessionsauftritt';
export const POINT_CONTEXT = 'Ablaufpunkt';
export const OPEN_LABEL = 'Öffnen';
export const CLOSE_LABEL = 'Schließen';
export const NONE = 'keine';
export const EMPTY_FILTER_NOTE = 'Hier gibt es keine Sessionsauftritte.';
export const HEALTH_LABEL = 'Überblick der Sessionsauftritte';
export const FILTER_LABEL = 'Sessionsauftritte filtern';
export const SHARED_TITLE = 'Gemeinsame Leute';
export const CARRIERS_LABEL = 'Mehrfach dabei';
export const SPOTLIGHT_PRESS_LABEL = 'Sessionsauftritte hervorheben von';
export const SPOTLIGHT_CLEAR_LABEL = 'Aufheben';
export const NAME_LABEL = 'Name des Sessionsauftritts';
export const NAME_PLACEHOLDER = 'z. B. Gardemarsch';
export const KIND_CHOICE_LABEL = 'Art des Ablaufpunkts';
export const KINDS_LINK_LABEL = 'Arten';
export const SESSION_CHOICE_LABEL = 'Session des Sessionsauftritts';
export const SESSIONS_LABEL = 'Session wählen';

export const toSessionLabel = (sessionYear: number): string =>
  `Session ${sessionYearsLabelOf(sessionYear)}`;

export const toClosedActNote = (sessionYear: number | null): string =>
  sessionYear === null
    ? 'Abgeschlossen.'
    : `Die Session ${sessionYearsLabelOf(sessionYear)} ist vorbei.`;

export const toClosedSessionNote = (sessionYear: number): string =>
  `Die Session ${sessionYearsLabelOf(sessionYear)} ist vorbei.`;

export const GROUP_TITLE = 'Gruppe';
export const GROUP_FIELD_LABEL = 'Gruppe';
export const NO_GROUP_OPTION = 'Keine Gruppe';
export const WISHES_TITLE = 'Wünsche';
export const NEW_WISH_LABEL = 'Wunsch hinzufügen';
export const WISH_STRENGTH_LABEL = 'Wie fest?';
export const WISH_KIND_LABEL = 'Wann?';
export const REMOVE_WISH_LABEL = 'Wunsch entfernen';
export const SHARED_ACTS_LABEL = 'Sessionsauftritte mit gemeinsamen Leuten';
export const SAVE_LABEL = 'Speichern';
export const CREATE_LABEL = 'Anlegen';
export const ARCHIVE_LABEL = 'Archivieren';
export const RESTORE_LABEL = 'Wiederherstellen';
export const ARCHIVED_NOTE = 'Archiviert.';

const SET_FILTER_LABELS: Record<ActsSetFilter, string> = {
  all: 'Alle',
  points: 'Ablaufpunkte',
  archive: 'Archiv',
};

const SET_FILTER_ICONS: Record<ActsSetFilter, KkIconName> = {
  all: 'list',
  points: 'flag',
  archive: 'archive',
};

export const KIND_FILTER_ICON: KkIconName = 'shapes';

export const toFilterLabel = (filter: ActsFilter, kindName: string | null): string =>
  typeof filter === 'number' ? (kindName ?? '') : SET_FILTER_LABELS[filter];

export const toFilterIcon = (filter: ActsFilter): KkIconName =>
  typeof filter === 'number' ? KIND_FILTER_ICON : SET_FILTER_ICONS[filter];

export const toFilterAriaLabel = (label: string, count: number): string =>
  `${label}: ${count === 0 ? NONE : count}`;

export const toKindsLinkMeta = (kinds: number, spread: number): string =>
  spread === 0
    ? countOf(kinds, 'Art', 'Arten')
    : `${countOf(kinds, 'Art', 'Arten')} · ${spread} nicht hintereinander`;

export const META_SEPARATOR = ' · ';

export const countOf = (value: number, one: string, many: string): string =>
  `${value} ${value === 1 ? one : many}`;

export const toCastFact = (present: number): string =>
  present === 0 ? 'niemand eingetragen' : `${present} dabei`;

export const toRunsFact = (runs: number): string =>
  runs === 1 ? 'in 1 Ablauf' : `in ${runs} Abläufen`;

export const toOverlapLabel = (shared: number, total: number): string =>
  shared === 0
    ? 'Niemand steht auch woanders'
    : `${shared} von ${total} ${shared === 1 ? 'steht' : 'stehen'} auch woanders`;

export const toOverlapCaption = (shared: number): string =>
  shared === 0 ? 'nur hier' : 'auch woanders';

export const toCarriersRingLabel = (carriers: number, people: number): string =>
  `${carriers} von ${people} Leuten stehen in mehreren Sessionsauftritten`;

export const toCarriersLegend = (carriers: number): string => `${carriers} mehrfach`;

export const toSinglesLegend = (singles: number): string => `${singles} nur einmal`;

export const toSpotlightLine = (name: string, acts: number): string =>
  `${name} steht in ${countOf(acts, 'Sessionsauftritt', 'Sessionsauftritten')}`;

export const toSharedActMeta = (shared: number): string =>
  `${shared} ${shared === 1 ? 'Person' : 'Leute'} gemeinsam`;

const NAME_ISSUES: Record<NameIssue, string> = {
  missing: 'Der Sessionsauftritt braucht einen Namen.',
  tooLong: 'Höchstens 80 Zeichen.',
};

export const toNameIssueText = (issue: NameIssue): string => NAME_ISSUES[issue];

const WISH_PHRASES: Record<ActWishKind, string> = {
  first: 'ganz am Anfang',
  last: 'ganz am Ende',
  firstHalf: 'erste Hälfte',
  secondHalf: 'zweite Hälfte',
  early: 'früh',
  late: 'spät',
};

export const toWishChipLabel = (kind: ActWishKind, strength: Strength): string =>
  strength === 'must' ? `Muss ${WISH_PHRASES[kind]}` : `möglichst ${WISH_PHRASES[kind]}`;

export const toWishKindLabel = (kind: ActWishKind): string => WISH_PHRASES[kind];

const STRENGTH_STATE_LABELS: Record<Strength, string> = {
  must: 'fester Wunsch',
  prefer: 'Wunsch, wenn es passt',
};

export const toStrengthStateLabel = (strength: Strength): string => STRENGTH_STATE_LABELS[strength];

export const toPaneContext = (
  isNew: boolean,
  groupName: string | null,
  kindName: string | null,
): string => {
  const head = isNew ? NEW_ACT_TITLE : (groupName ?? POINT_CONTEXT);

  return kindName === null ? head : `${head}${META_SEPARATOR}${kindName}`;
};

export const toShortName = (firstName: string, lastName: string): string => {
  const [initial] = lastName.trim();

  return initial === undefined ? firstName : `${firstName} ${initial}.`;
};

export const toFullName = (firstName: string, lastName: string): string =>
  `${firstName} ${lastName}`;

export const toCoEditorGrantedMessage = (name: string): string =>
  `${name} darf jetzt mitbearbeiten.`;

export const toCoEditorRevokedMessage = (name: string): string =>
  `${name} bearbeitet nicht mehr mit.`;
