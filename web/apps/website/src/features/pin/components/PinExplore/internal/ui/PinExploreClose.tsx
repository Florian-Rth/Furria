import { kkTokens } from '@furria/ui/tokens';
import CloseIcon from '@mui/icons-material/Close';
import Button from '@mui/material/Button';
import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';
import { usePinExploreEngine } from '../logic/pin-explore-context';

interface PinExploreCloseProps {
  sx?: SxProps<Theme>;
}

const BUTTON_SX = (theme: Theme) => ({
  minHeight: theme.spacing(6),
  px: 2.5,
  borderRadius: `${kkTokens.radius.pill}px`,
  typography: 'subtitle1',
  bgcolor: 'action.selected',
  '&:hover': { bgcolor: 'action.focus' },
});

export const PinExploreClose: FC<PinExploreCloseProps> = ({ sx }) => {
  const engine = usePinExploreEngine();
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Button
      color="inherit"
      startIcon={<CloseIcon />}
      onClick={engine.closeExplore}
      sx={[BUTTON_SX, ...sxList]}
    >
      {PIN_EXPLORE_COPY.close}
    </Button>
  );
};
