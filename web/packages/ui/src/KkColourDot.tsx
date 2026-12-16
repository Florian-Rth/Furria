import Box from '@mui/material/Box';
import type { FC } from 'react';
import { COLOUR_DOT_EDGE, colourDotPaint } from './internal/colour-dot-paint';
import type { KkSx } from './kk-sx';

interface KkColourDotProps {
  colour: string;
  label?: string;
  sx?: KkSx;
}

export const KkColourDot: FC<KkColourDotProps> = ({ colour, label, sx }) => {
  const decorative = label === undefined;
  const role = decorative ? undefined : 'img';
  const hidden = decorative ? true : undefined;

  return (
    <Box
      component="span"
      role={role}
      aria-label={label}
      aria-hidden={hidden}
      data-kk-colour-dot
      sx={[
        (theme) => ({
          display: 'inline-block',
          flexShrink: 0,
          width: '1.125rem',
          height: '1.125rem',
          ...colourDotPaint(theme, colour, COLOUR_DOT_EDGE),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
};
