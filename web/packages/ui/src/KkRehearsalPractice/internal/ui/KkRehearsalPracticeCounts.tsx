import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

const DOT_SIZE = '0.5625rem';

interface KkRehearsalPracticeCountsProps {
  count: number;
  lit: number;
  label: string;
}

export const KkRehearsalPracticeCounts: FC<KkRehearsalPracticeCountsProps> = ({
  count,
  lit,
  label,
}) => {
  const dots = Array.from({ length: count }, (_, index) => (
    <Box
      key={index}
      data-lit={index <= lit}
      sx={{
        width: DOT_SIZE,
        height: DOT_SIZE,
        borderRadius: `${kkTokens.radius.pill}px`,
        backgroundColor: 'divider',
        '&[data-lit="true"]': { backgroundColor: 'text.primary' },
      }}
    />
  ));

  return (
    <Stack direction="row" role="img" aria-label={label} sx={{ alignItems: 'center', gap: 0.875 }}>
      {dots}
    </Stack>
  );
};
