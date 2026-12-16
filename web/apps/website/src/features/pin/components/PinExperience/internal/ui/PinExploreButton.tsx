import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';

interface PinExploreButtonProps {
  onOpen: () => void;
}

export const PinExploreButton: FC<PinExploreButtonProps> = ({ onOpen }) => (
  <KkButton variant="contained" size="large" fullWidth onClick={onOpen}>
    {PIN_EXPLORE_COPY.open}
  </KkButton>
);
