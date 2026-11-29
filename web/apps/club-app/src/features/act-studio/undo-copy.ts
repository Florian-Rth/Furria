import type { ChangeKind } from '@furria/studio/edit-history';
import type { ChoreographyVersion } from './schemas';

export const CHANGE_TEXT: Record<ChangeKind, string> = {
  songOrder: 'Liedfolge geändert',
  songSettings: 'Lied eingestellt',
  stepMark: 'Schritt gesetzt',
  stepMove: 'Schrittgrenze verschoben',
  stepsAdd: 'Schritte angelegt',
  stepEnd: 'Schrittende verschoben',
  stepSplit: 'Schritt geteilt',
  stepMerge: 'Schritte zusammengelegt',
  stepCheck: 'Schrittgrenze geprüft',
  stepName: 'Schritt umbenannt',
  stepRemove: 'Schritt entfernt',
  stepDelete: 'Schritt gelöscht',
  stepSwap: 'Schritte getauscht',
  partAdd: 'Teil angelegt',
  partSettings: 'Teil geändert',
  partRemove: 'Teil entfernt',
  partStart: 'Teil angelegt',
  partEnd: 'Teilende verschoben',
  videoName: 'Video benannt',
  videoStart: 'Video verschoben',
  spotAdd: 'Platz hinzugefügt',
  spotRemove: 'Platz entfernt',
  spotAssign: 'Platz besetzt',
  tracks: 'Aufstellung geändert',
};

const HISTORY_YOU = 'Du';
export const HISTORY_UNDONE = 'zurückgenommen';

export const VERSIONS_TITLE = 'Fassungen der Aufstellung';
export const VERSIONS_OLDER = 'Ältere Fassungen laden';
export const VERSIONS_OLDER_RETRY = 'Ältere Fassungen erneut laden';
export const VERSIONS_EMPTY = 'Noch keine Fassung gespeichert.';
export const VERSIONS_FAILED = 'Die Fassungen konnten nicht geladen werden.';
const VERSION_RESTORE = 'Wiederherstellen';
export const VERSION_CURRENT = 'aktuell';
const UNKNOWN_AUTHOR = 'Unbekannt';

const VERSION_KIND_TEXT: Record<ChoreographyVersion['kind'], string> = {
  saved: 'Gespeichert',
  restored: 'Wiederhergestellt',
  spotRemoved: 'Platz entfernt',
  musicReplaced: 'Musik ersetzt',
};

const STAMP = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});
const CLOCK = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

export const versionLabelOf = (version: ChoreographyVersion): string => {
  const kind = VERSION_KIND_TEXT[version.kind];

  return version.restoredFromVersion === null
    ? `Fassung ${version.version} · ${kind}`
    : `Fassung ${version.version} · ${kind} aus Fassung ${version.restoredFromVersion}`;
};

export const versionMetaOf = (version: ChoreographyVersion): string => {
  const author =
    version.savedBy === null
      ? UNKNOWN_AUTHOR
      : `${version.savedBy.firstName} ${version.savedBy.lastName}`;

  return `${author} · ${STAMP.format(new Date(version.savedAt))}`;
};

export const restoreLabelOf = (version: ChoreographyVersion): string =>
  `${VERSION_RESTORE}: Fassung ${version.version}`;

export const visitMetaOf = (at: number): string => `${HISTORY_YOU} · ${CLOCK.format(new Date(at))}`;
