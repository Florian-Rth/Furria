import { KkHubRow } from '@furria/ui/KkHubRow';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { CLOTHING_PATH, CLOTHING_TITLE } from '../clothing-paths';

export const ClothingHubRow: FC = () => {
  const { isAffiliated } = usePermissions();

  if (!isAffiliated) {
    return null;
  }

  return <KkHubRow label={CLOTHING_TITLE} icon="wardrobe" component={Link} to={CLOTHING_PATH} />;
};
