import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';

const FIGURE_ROOM = { width: '100%', display: 'block', p: 2, pb: 5 } as const;

interface KkRehearsalLandingReachProps extends PropsWithChildren {
  label: string;
  onSelect: (() => void) | null;
}

export const KkRehearsalLandingReach: FC<KkRehearsalLandingReachProps> = ({
  label,
  onSelect,
  children,
}) => {
  if (onSelect === null) {
    return (
      <Box role="img" aria-label={label} sx={FIGURE_ROOM}>
        {children}
      </Box>
    );
  }

  return (
    <ButtonBase aria-label={label} onClick={onSelect} sx={[rehearsalReach, FIGURE_ROOM]}>
      {children}
    </ButtonBase>
  );
};
