import type { Strength } from '@/features/running-order/schemas';
import type { ActKind, SpreadChoice } from './schemas';

export interface ActKindSections {
  fromGroupKinds: ActKind[];
  own: ActKind[];
  archived: ActKind[];
}

export const isFromGroupKind = (kind: ActKind): boolean => kind.groupKindId !== null;

export const actKindSectionsOf = (kinds: readonly ActKind[]): ActKindSections => ({
  fromGroupKinds: kinds.filter((kind) => isFromGroupKind(kind) && kind.archivedOn === null),
  own: kinds.filter((kind) => !isFromGroupKind(kind) && kind.archivedOn === null),
  archived: kinds.filter((kind) => !isFromGroupKind(kind) && kind.archivedOn !== null),
});

export const runningActKindsOf = (kinds: readonly ActKind[]): ActKind[] =>
  kinds.filter((kind) => kind.archivedOn === null);

export const findRunningActKind = (
  kinds: readonly ActKind[],
  actKindId: number | null,
): ActKind | null =>
  kinds.find((kind) => kind.actKindId === actKindId && kind.archivedOn === null) ?? null;

export const spreadChoiceOf = (spread: Strength | null): SpreadChoice => spread ?? 'off';
