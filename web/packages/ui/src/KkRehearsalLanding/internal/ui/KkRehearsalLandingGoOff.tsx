import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import { goPill } from '../go-paint';
import { KkRehearsalLandingGoText } from './KkRehearsalLandingGoText';

interface KkRehearsalLandingGoOffProps {
  label: string;
  hint: string;
}

export const KkRehearsalLandingGoOff: FC<KkRehearsalLandingGoOffProps> = ({ label, hint }) => (
  <Stack
    direction="row"
    sx={[
      goPill,
      {
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: 'divider',
        color: 'text.disabled',
      },
    ]}
  >
    <KkRehearsalLandingGoText icon="play" label={label} hint={hint} />
  </Stack>
);
