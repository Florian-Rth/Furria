import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { HUB_ENTRY_LABEL, HUB_PATH } from '../clothing-hub-copy';

export const useClothingHubEntry = (): KkScreenActions | undefined => {
  const navigate = useNavigate();
  const manages = usePermissions().has(PERMISSION_KEYS.clothingManage);

  if (!manages) {
    return undefined;
  }

  const openHub = (): void => {
    void navigate({ to: HUB_PATH });
  };

  return [
    {
      id: 'clothing-hub',
      label: HUB_ENTRY_LABEL,
      icon: 'manage',
      link: { to: HUB_PATH },
      onSelect: openHub,
    },
  ];
};
