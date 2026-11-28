import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';
import { INSET_GAP, INSET_SIDE } from '../picture-places';

interface KkRehearsalStepSwapProps {
  label: string;
  onSwap: () => void;
}

export const KkRehearsalStepSwap: FC<KkRehearsalStepSwapProps> = ({ label, onSwap }) => (
  <ButtonBase
    aria-label={label}
    onClick={onSwap}
    sx={[
      rehearsalReach,
      (theme) => ({
        position: 'absolute',
        right: theme.spacing(INSET_GAP),
        bottom: theme.spacing(INSET_GAP),
        width: theme.spacing(INSET_SIDE),
        height: theme.spacing(INSET_SIDE),
        zIndex: 3,
        borderRadius: `${kkTokens.radius.base / 2}px`,
      }),
    ]}
  />
);
