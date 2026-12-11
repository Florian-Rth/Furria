import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import type { HubDancesAccess } from '../hub-dances-access';
import { toHubDancesAccess } from '../hub-dances-access';
import type { GroupHub } from '../schemas';

export const useHubDancesAccess = (hub: GroupHub | undefined): HubDancesAccess => {
  const permissions = usePermissions();

  return toHubDancesAccess(
    hub,
    usePlansRunningOrder(),
    permissions.has(PERMISSION_KEYS.actsEditDances),
  );
};
