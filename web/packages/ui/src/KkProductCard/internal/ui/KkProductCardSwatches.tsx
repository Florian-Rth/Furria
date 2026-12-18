import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { COLOUR_DOT_EDGE, colourDotPaint } from '../../../internal/colour-dot-paint';
import type { KkSx } from '../../../kk-sx';

const SHOWN_DOTS = 5;

const dotPaint =
  (colour: string): KkSx =>
  (theme) => ({
    width: '0.625rem',
    height: '0.625rem',
    flexShrink: 0,
    ...colourDotPaint(theme, colour, COLOUR_DOT_EDGE / 2),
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
