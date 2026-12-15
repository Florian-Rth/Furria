import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';

const SHOWN_DOTS = 5;

const dotPaint = (colour: string): KkSx => ({
  width: '0.625rem',
  height: '0.625rem',
  borderRadius: '50%',
  flexShrink: 0,
  backgroundColor: colour,
  borderWidth: kkTokens.line.hair / 2,
  borderStyle: 'solid',
  borderColor: 'divider',
});

interface KkProductCardSwatchesProps {
  colours: readonly string[];
  label: string;
}

export const KkProductCardSwatches: FC<KkProductCardSwatchesProps> = ({ colours, label }) => {
  const dots = [...new Set(colours)]
    .slice(0, SHOWN_DOTS)
    .map((colour) => <Box key={colour} component="span" sx={dotPaint(colour)} />);

  return (
    <Stack
      direction="row"
      component="span"
      sx={{ alignItems: 'center', gap: 0.5, minWidth: 0, color: 'text.secondary' }}
    >
      {dots}
      <Box component="span" sx={{ typography: 'caption', ml: 0.25, whiteSpace: 'nowrap' }}>
        {label}
      </Box>
    </Stack>
  );
};
