import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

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
        {
          display: 'inline-block',
          flexShrink: 0,
          width: '1.125rem',
          height: '1.125rem',
          borderRadius: '50%',
          backgroundColor: colour,
          borderWidth: kkTokens.line.hair,
          borderStyle: 'solid',
          borderColor: 'divider',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
};
