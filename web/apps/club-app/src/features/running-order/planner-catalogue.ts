import { knownGroupsOf } from '@/features/acts/acts-catalogue';
import { placedLinesOf } from '@/features/running-order/running-order-ops';
import { actLineKeyOf, groupLineKeyOf } from '@/features/running-order/running-order-review';
import type {
  ActGroup,
  CatalogueAct,
  LineKey,
  RunningOrderSummary,
} from '@/features/running-order/schemas';
import type { RunningOrderDraft } from '@/features/running-order/types';

export interface CatalogueActRow {
  kind: 'act';
  key: LineKey;
  act: CatalogueAct;
  title: string;
  actName: string | null;
}

export interface CatalogueGroupRow {
  kind: 'group';
  key: LineKey;
  group: ActGroup;
}

export type CatalogueRow = CatalogueActRow | CatalogueGroupRow;

export type CatalogueSection =
  | { kind: 'groups'; id: string; rows: CatalogueRow[] }
  | { kind: 'group'; id: string; group: ActGroup; rows: CatalogueRow[] }
  | { kind: 'points'; id: string; rows: CatalogueRow[] };

export type CatalogueRowState =
  | { kind: 'off' }
  | { kind: 'placed'; place: number }
  | { kind: 'new' };

export interface PreviousEvening {
  eventId: number;
  title: string;
  startsAt: string;
  actIds: number[];
  missing: number;
}

const POINTS_SECTION_ID = 'points';
const GROUPS_SECTION_ID = 'groups';
const MAX_PREVIOUS = 3;
const COLLATOR = new Intl.Collator('de-DE');

const hasLine = (draft: RunningOrderDraft, key: LineKey): boolean =>
  draft.lines.some((line) => line.key === key);

const isInEvening = (draft: RunningOrderDraft, actId: number): boolean =>
  hasLine(draft, actLineKeyOf(actId));

export const availableActsOf = (
  acts: readonly CatalogueAct[],
  draft: RunningOrderDraft,
): CatalogueAct[] => acts.filter((act) => !act.archived && !isInEvening(draft, act.actId));

export const catalogueRowStateOf = (draft: RunningOrderDraft, key: LineKey): CatalogueRowState => {
  if (!hasLine(draft, key)) {
    return { kind: 'off' };
  }

  const index = placedLinesOf(draft).findIndex((line) => line.key === key);

  return index < 0 ? { kind: 'new' } : { kind: 'placed', place: index + 1 };
};

export const archivedLeftOutOf = (
  acts: readonly CatalogueAct[],
  draft: RunningOrderDraft,
  actIds: readonly number[],
): number =>
  acts.filter((act) => act.archived && actIds.includes(act.actId) && !isInEvening(draft, act.actId))
    .length;

export const archivedActIdsOf = (acts: readonly CatalogueAct[]): Set<number> =>
  new Set(acts.filter((act) => act.archived).map((act) => act.actId));

const byName = (left: { name: string }, right: { name: string }): number =>
  COLLATOR.compare(left.name, right.name);

const actRowOf = (act: CatalogueAct, title: string): CatalogueRow => ({
  kind: 'act',
  key: actLineKeyOf(act.actId),
  act,
  title,
  actName: act.name === title ? null : act.name,
});

const groupRowKeyOf = (draft: RunningOrderDraft, groupId: number): LineKey =>
  draft.lines.find((line) => line.act.group?.groupId === groupId)?.key ?? groupLineKeyOf(groupId);

export const catalogueSectionsOf = (
  acts: readonly CatalogueAct[],
  groups: readonly ActGroup[],
  draft: RunningOrderDraft,
): CatalogueSection[] => {
  const shown = acts.filter((act) => !act.archived || isInEvening(draft, act.actId)).sort(byName);
  const single: CatalogueRow[] = [];
  const unfolded: CatalogueSection[] = [];

  for (const group of knownGroupsOf(groups, acts)) {
    const own = shown.filter((act) => act.group?.groupId === group.groupId);
    const [only] = own;

    if (own.length > 1) {
      unfolded.push({
        kind: 'group',
        id: `group:${group.groupId}`,
        group,
        rows: own.map((act) => actRowOf(act, act.name)),
      });
    } else if (only !== undefined) {
      single.push(actRowOf(only, group.name));
    } else if (groups.some((candidate) => candidate.groupId === group.groupId)) {
      single.push({ kind: 'group', key: groupRowKeyOf(draft, group.groupId), group });
    }
  }

  const points = shown.filter((act) => act.group === null).map((act) => actRowOf(act, act.name));

  return [
    ...(single.length === 0
      ? []
      : [{ kind: 'groups' as const, id: GROUPS_SECTION_ID, rows: single }]),
    ...unfolded,
    ...(points.length === 0
      ? []
      : [{ kind: 'points' as const, id: POINTS_SECTION_ID, rows: points }]),
  ];
};

export const previousEveningsOf = (
  summaries: readonly RunningOrderSummary[],
  eventId: number,
  acts: readonly CatalogueAct[],
  draft: RunningOrderDraft,
): PreviousEvening[] => {
  const availableIds = availableActsOf(acts, draft).map((act) => act.actId);

  return summaries
    .filter((summary) => summary.eventId !== eventId)
    .map((summary) => ({
      eventId: summary.eventId,
      title: summary.title,
      startsAt: summary.startsAt,
      actIds: summary.actIds,
      missing: summary.actIds.filter((actId) => availableIds.includes(actId)).length,
    }))
    .filter((evening) =>
      evening.actIds.some((actId) => acts.some((act) => act.actId === actId && !act.archived)),
    )
    .sort((left, right) => Date.parse(right.startsAt) - Date.parse(left.startsAt))
    .slice(0, MAX_PREVIOUS);
};
