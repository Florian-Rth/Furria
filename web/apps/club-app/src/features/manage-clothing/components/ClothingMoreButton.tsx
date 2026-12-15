import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import { MORE_LABEL } from '../clothing-hub-copy';

interface ClothingMoreButtonProps {
  loading: boolean;
  onMore: () => void;
}

export const ClothingMoreButton: FC<ClothingMoreButtonProps> = ({ loading, onMore }) => (
  <KkButton variant="outlined" loading={loading} onClick={onMore}>
    {MORE_LABEL}
  </KkButton>
);
