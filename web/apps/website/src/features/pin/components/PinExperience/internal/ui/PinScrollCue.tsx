import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_LOAD_COPY } from '../../../../pin-content';
import { PIN_GOLD } from '../../../../pin-palette';

interface PinScrollCueProps {
  ready: boolean;
  sx?: SxProps<Theme>;
}

export const PinScrollCue: FC<PinScrollCueProps> = ({ ready, sx }) => {
  const cueState = ready ? 'ready' : 'waiting';
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Stack
      direction="row"
      data-cue={cueState}
      sx={[
        {
          alignItems: 'center',
          gap: 1.5,
          opacity: 0,
          transition: 'opacity 0.8s ease',
          '&[data-cue="ready"]': { opacity: 'clamp(0, (0.14 - var(--beat-p, 0)) / 0.1, 1)' },
          '@keyframes pin-cue-pulse': {
            '0%': { transform: 'scaleY(0)', opacity: 1 },
            '55%': { transform: 'scaleY(1)', opacity: 1 },
            '100%': { transform: 'scaleY(1)', opacity: 0.5 },
          },
        },
        ...sxList,
      ]}
    >
      <Box
        aria-hidden
        sx={(theme) => ({
          width: kkTokens.line.hair,
          height: theme.spacing(4),
          bgcolor: PIN_GOLD,
          transformOrigin: 'top center',
          transform: 'scaleY(0)',
          '[data-cue="ready"] > &': { animation: 'pin-cue-pulse 1.4s ease 0.3s forwards' },
        })}
      />
      <Typography variant="overline" sx={{ ...kkTokens.eyebrow, color: 'text.secondary' }}>
        {PIN_LOAD_COPY.scrollCue}
      </Typography>
    </Stack>
  );
};
