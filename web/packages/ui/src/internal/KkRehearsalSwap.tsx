import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { kkTokens } from '../tokens';
import { rehearsalReach } from './rehearsal-paint';
import { INSET_GAP, INSET_SIDE } from './rehearsal-picture';

interface KkRehearsalSwapProps {
  label: string;
  onSwap: () => void;
}

export const KkRehearsalSwap: FC<KkRehearsalSwapProps> = ({ label, onSwap }) => (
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
