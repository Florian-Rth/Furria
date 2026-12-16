import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { clockHandTransform, clockTurnsOf } from '../../../../pin-clock-dial';
import type { PinClockSize, PinWindow } from '../../../../pin-content';
import { usePinCounter } from '../logic/use-pin-counter';
import { PinClockDial } from './PinClockDial';

interface PinClockProps {
  clockKey: string;
  initial: string;
  fromSeconds: number;
  toSeconds: number;
  scrub: PinWindow;
  size: PinClockSize;
  suffix?: string;
  sx?: SxProps<Theme>;
}

const DIGITS_SX = {
  color: 'text.primary',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  lineHeight: 1,
} as const;

const FULL_DIGITS_SX = { ...DIGITS_SX, gridArea: '1 / 1' } as const;

const SUFFIX_SX = { color: 'text.secondary' } as const;

const COMPACT_ROW_SX = { alignItems: 'center', gap: 2 } as const;

const FULL_DIAL_SX = { gridArea: '1 / 1', width: '100%', height: '100%' } as const;

const COMPACT_DIAL_SX: SxProps<Theme> = (theme) => ({
  width: theme.spacing(7),
  height: theme.spacing(7),
  flexShrink: 0,
});

const FULL_CLOCK_SX: SxProps<Theme> = (theme) => ({
  display: 'grid',
  placeItems: 'center',
  width: theme.spacing(28),
  height: theme.spacing(28),
  [theme.breakpoints.up('md')]: { width: theme.spacing(40), height: theme.spacing(40) },
});

export const PinClock: FC<PinClockProps> = ({
  clockKey,
  initial,
  fromSeconds,
  toSeconds,
  scrub,
  size,
  suffix,
  sx,
}) => {
  const textRef = usePinCounter(clockKey);
  const handTransform = clockHandTransform(scrub, clockTurnsOf(fromSeconds, toSeconds));
  const sxList = Array.isArray(sx) ? sx : [sx];

  if (size === 'compact') {
    return (
      <Stack direction="row" sx={[COMPACT_ROW_SX, ...sxList]}>
        <PinClockDial handTransform={handTransform} sx={COMPACT_DIAL_SX} />
        <Typography ref={textRef} variant="h2" component="p" sx={DIGITS_SX}>
          {initial}
        </Typography>
        <Typography variant="subtitle1" component="p" sx={SUFFIX_SX}>
          {suffix}
        </Typography>
      </Stack>
    );
  }

  return (
    <Box sx={[FULL_CLOCK_SX, ...sxList]}>
      <PinClockDial handTransform={handTransform} sx={FULL_DIAL_SX} />
      <Typography ref={textRef} variant="display" component="p" sx={FULL_DIGITS_SX}>
        {initial}
      </Typography>
    </Box>
  );
};
