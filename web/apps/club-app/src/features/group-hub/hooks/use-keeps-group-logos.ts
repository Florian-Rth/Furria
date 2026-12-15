import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import type { GroupHub } from '../schemas';

export const useKeepsGroupLogos = (hub: GroupHub | undefined): boolean | null => {
  const permissions = usePermissions();

  if (hub === undefined || permissions.isUndecided) {
    return null;
  }

  return hub.viewerIsAdmin || permissions.has(PERMISSION_KEYS.clothingManage);
};
