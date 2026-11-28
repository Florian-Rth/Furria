import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { KkEyebrow } from '../../../KkEyebrow';

const PIP_SIDE = 6;
const MOST_PIPS = 8;
const DIM_PIP = 0.2;

interface KkRehearsalLandingPipsProps {
  label: string;
  count: number;
  index: number;
}

export const KkRehearsalLandingPips: FC<KkRehearsalLandingPipsProps> = ({
  label,
  count,
  index,
}) => {
  const shown = count <= MOST_PIPS;
  const pips = shown
    ? Array.from({ length: count }, (_, pip) => (
        <Box
          key={pip}
          component="span"
          sx={{
            width: PIP_SIDE,
            height: PIP_SIDE,
            borderRadius: '50%',
            backgroundColor: 'text.primary',
            opacity: pip === index ? 1 : DIM_PIP,
            transition: 'opacity 0.3s ease',
          }}
        />
      ))
    : null;
  const text = shown ? label : `${label} ${index + 1}/${count}`;

  return (
    <Stack
      direction="row"
      aria-hidden
      sx={(theme) => ({
        position: 'absolute',
        left: theme.spacing(2),
        bottom: theme.spacing(1.5),
        alignItems: 'center',
        gap: 0.75,
        pointerEvents: 'none',
      })}
    >
      {pips}
      <KkEyebrow tone="muted" sx={{ ml: 0.5 }}>
        {text}
      </KkEyebrow>
    </Stack>
  );
};
