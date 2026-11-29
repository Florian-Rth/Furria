import type { GroupHub } from './schemas';

export interface HubDancesAccess {
  sees: boolean;
  creates: boolean;
}

export const toHubDancesAccess = (
  hub: GroupHub,
  plansRunningOrder: boolean,
  editsEveryDance: boolean,
): HubDancesAccess => {
  const creates = hub.viewerIsAdmin || plansRunningOrder;

  return { sees: creates || hub.viewerIsMember || editsEveryDance, creates };
};
