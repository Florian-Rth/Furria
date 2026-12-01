import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

interface KkRehearsalPracticePlaceProps {
  eyebrow: string;
  number: string;
  total: string;
}

export const KkRehearsalPracticePlace: FC<KkRehearsalPracticePlaceProps> = ({
  eyebrow,
  number,
  total,
}) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
    <Typography
      component="span"
      variant="overline"
      sx={{
        fontWeight: 800,
        letterSpacing: kkTokens.type.tracking.section,
        color: 'text.secondary',
      }}
    >
      {eyebrow}
    </Typography>
    <Typography
      component="span"
      variant="h2"
      sx={{ minWidth: '1.5ch', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
    >
      {number}
    </Typography>
    <Typography
      component="span"
      variant="subtitle2"
      sx={{ color: 'text.disabled', fontVariantNumeric: 'tabular-nums' }}
    >
      {total}
    </Typography>
  </Stack>
);
