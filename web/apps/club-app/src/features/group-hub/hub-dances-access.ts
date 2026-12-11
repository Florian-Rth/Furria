import type { GroupHub } from './schemas';

export interface HubDancesAccess {
  sees: boolean;
  creates: boolean;
}

const NO_ACCESS: HubDancesAccess = { sees: false, creates: false };

export const toHubDancesAccess = (
  hub: GroupHub | undefined,
  plansRunningOrder: boolean,
  editsEveryDance: boolean,
): HubDancesAccess => {
  if (hub === undefined || !hub.hasRehearsalRoom) {
    return NO_ACCESS;
  }

  const creates = hub.viewerIsAdmin || plansRunningOrder || editsEveryDance;

  return { sees: creates || hub.viewerIsMember, creates };
};
