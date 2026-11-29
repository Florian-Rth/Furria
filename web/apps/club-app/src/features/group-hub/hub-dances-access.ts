import type { GroupHub } from './schemas';

export interface HubDancesAccess {
  sees: boolean;
  creates: boolean;
}

export const toHubDancesAccess = (
  hub: GroupHub,
  plansRunningOrder: boolean,
  readsEveryDance: boolean,
): HubDancesAccess => {
  const creates = hub.viewerIsAdmin || plansRunningOrder;

  return { sees: creates || hub.viewerIsMember || readsEveryDance, creates };
};
