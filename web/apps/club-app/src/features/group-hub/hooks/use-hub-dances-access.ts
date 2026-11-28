import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import type { HubDancesAccess } from '../hub-dances-access';
import { toHubDancesAccess } from '../hub-dances-access';
import type { GroupHub } from '../schemas';

export const useHubDancesAccess = (hub: GroupHub): HubDancesAccess =>
  toHubDancesAccess(hub, usePlansRunningOrder());
