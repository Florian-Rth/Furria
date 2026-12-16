import { KkIconButton } from '@furria/ui/KkIconButton';
import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';
import { usePinExploreEngine } from '../logic/pin-explore-context';

interface PinExploreCloseProps {
  sx?: SxProps<Theme>;
}

export const PinExploreClose: FC<PinExploreCloseProps> = ({ sx }) => {
  const engine = usePinExploreEngine();

  return (
    <KkIconButton
      label={PIN_EXPLORE_COPY.close}
      icon="close"
      onClick={engine.closeExplore}
      sx={sx}
    />
  );
};
