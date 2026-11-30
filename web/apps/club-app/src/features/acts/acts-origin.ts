import type { KkScreenActionLink, KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { CatalogueAct } from '@/features/running-order/schemas';
import {
  EVENTS_ORIGIN,
  GROUPS_TITLE,
  MORE_ORIGIN,
  START_ORIGIN,
} from '@/features/session/app-sections';
import type { BackStackSpot } from '@/lib/back-stack';
import type { ActScreenSearch } from './schemas';

export const PLANNER_PATH = '/events/$eventId/running-order';
export const GROUP_HUB_PATH = '/groups/$groupId';
export const NEW_ACT_PANE_PATH = '/events/acts/new';
export const ACT_PANE_PATH = '/events/acts/$actId';
export const ACT_PAGE_PATH = '/acts/$actId';

export type ActPageReturn = { kind: 'group'; groupId: number } | { kind: 'start' };

export const actPagePathOf = (actId: number): string =>
  ACT_PAGE_PATH.replace('$actId', String(actId));

export interface ActPageLink {
  to: string;
  search: Record<string, string | number>;
}

const ORIGIN_KEYS = ['from', 'group'] as const;

export type ActOriginSearch = Record<string, string | number>;

export const originSearchOf = (search: ActScreenSearch): ActOriginSearch =>
  Object.fromEntries(
    ORIGIN_KEYS.flatMap((key) => {
      const value = search[key];

      return value === undefined ? [] : [[key, value]];
    }),
  );

const plannerOriginOf = (eventId: number): KkScreenOrigin => ({
  label: 'Ablauf',
  to: PLANNER_PATH,
  params: { eventId: String(eventId) },
  search: { mode: 'pick' },
});

const groupOriginOf = (groupId: number, name: string): KkScreenOrigin => ({
  label: name,
  to: GROUP_HUB_PATH,
  params: { groupId: String(groupId) },
});

export const actPageReturnOf = (
  search: ActScreenSearch,
  act: CatalogueAct | null,
): ActPageReturn => {
  const groupId = search.group ?? act?.group?.groupId ?? null;

  if (search.from === 'start' || groupId === null) {
    return { kind: 'start' };
  }

  return { kind: 'group', groupId };
};

export const actPageOriginOf = (
  target: ActPageReturn,
  act: CatalogueAct | null,
): KkScreenOrigin => {
  if (target.kind === 'group') {
    const name = act?.group?.groupId === target.groupId ? act.group.name : GROUPS_TITLE;

    return groupOriginOf(target.groupId, name);
  }

  return START_ORIGIN;
};

export interface ActsCatalogueAccess {
  plans: boolean;
  managesEvents: boolean;
}

export type ActsCatalogueReturn =
  | { kind: 'planner'; eventId: number }
  | { kind: 'events' }
  | { kind: 'more' }
  | { kind: 'start' };

export const actsCatalogueReturnOf = (
  from: number | undefined,
  access: ActsCatalogueAccess,
): ActsCatalogueReturn => {
  if (!access.plans) {
    return { kind: 'start' };
  }
  if (from !== undefined) {
    return { kind: 'planner', eventId: from };
  }

  return access.managesEvents ? { kind: 'events' } : { kind: 'more' };
};

export const actsCatalogueOriginOf = (target: ActsCatalogueReturn): KkScreenOrigin => {
  switch (target.kind) {
    case 'planner':
      return plannerOriginOf(target.eventId);
    case 'events':
      return EVENTS_ORIGIN;
    case 'more':
      return MORE_ORIGIN;
    case 'start':
      return START_ORIGIN;
  }
};

export const originTextSearchOf = (search: ActScreenSearch): Record<string, string> =>
  Object.fromEntries(
    Object.entries(originSearchOf(search)).map(([key, value]) => [key, String(value)]),
  );

const comesFromLandingOf = (spot: BackStackSpot | undefined, actId: number): boolean =>
  spot?.pathname === actPagePathOf(actId);

export const landingOriginOf = (
  actId: number,
  search: ActScreenSearch,
  name: string,
): KkScreenOrigin => ({
  label: name,
  to: ACT_PAGE_PATH,
  params: { actId: String(actId) },
  search: originTextSearchOf(search),
});

export const landingLinkOf = (actId: number, search: ActScreenSearch): KkScreenActionLink => ({
  to: ACT_PAGE_PATH,
  params: { actId: String(actId) },
  search: originTextSearchOf(search),
});

export const playerOriginOf = (
  actId: number,
  search: ActScreenSearch,
  behind: BackStackSpot | undefined,
  away: KkScreenOrigin,
  name: string,
): KkScreenOrigin =>
  comesFromLandingOf(behind, actId) ? landingOriginOf(actId, search, name) : away;
