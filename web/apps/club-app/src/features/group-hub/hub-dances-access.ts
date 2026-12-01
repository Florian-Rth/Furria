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
  if (!hub.hasRehearsalRoom) {
    return { sees: false, creates: false };
  }

  const creates = hub.viewerIsAdmin || plansRunningOrder || editsEveryDance;

  return { sees: creates || hub.viewerIsMember, creates };
};
