import type { CatalogueAct } from '@/features/running-order/schemas';
import { parsePositiveId } from '@/lib/positive-id';

export type ActsPane = { kind: 'new' } | { kind: 'act'; actId: number };

export interface ActsPaneMatch {
  routeId: string;
  params: Partial<Record<string, string>>;
}

export type OpenActsPane = { kind: 'new' } | { kind: 'act'; act: CatalogueAct };

const NEW_PANE_ROUTE_ID = '/_app/events_/acts/new';
const ACT_PANE_ROUTE_ID = '/_app/events_/acts/$actId';

export const actsPaneOf = (match: ActsPaneMatch | undefined): ActsPane | null => {
  if (match?.routeId === NEW_PANE_ROUTE_ID) {
    return { kind: 'new' };
  }
  if (match?.routeId !== ACT_PANE_ROUTE_ID) {
    return null;
  }

  const actId = parsePositiveId(match.params.actId);

  return actId === null ? null : { kind: 'act', actId };
};

export const openActsPaneOf = (
  pane: ActsPane | null,
  acts: readonly CatalogueAct[],
): OpenActsPane | null => {
  if (pane?.kind !== 'act') {
    return pane;
  }

  const act = acts.find((candidate) => candidate.actId === pane.actId);

  return act === undefined ? null : { kind: 'act', act };
};
