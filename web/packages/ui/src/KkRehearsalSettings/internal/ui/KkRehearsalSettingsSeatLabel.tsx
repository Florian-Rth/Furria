import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

const NUMBER_WIDTH = 3.5;
const NO_NUMBER = '–';

export type SeatTone = 'held' | 'open';

const NAME_INK: Record<SeatTone, string> = {
  held: 'text.primary',
  open: 'text.secondary',
};

interface KkRehearsalSettingsSeatLabelProps {
  number: number | null;
  name: string;
  meta: string | null;
  tone: SeatTone;
}

export const KkRehearsalSettingsSeatLabel: FC<KkRehearsalSettingsSeatLabelProps> = ({
  number,
  name,
  meta,
  tone,
}) => {
  const numberText = number === null ? NO_NUMBER : String(number);
  const numberInk = number === null ? 'text.disabled' : 'text.primary';
  const metaLine =
    meta === null ? null : (
      <Typography
        variant="caption"
        component="span"
        noWrap
        sx={{ fontWeight: 600, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    );

  return (
    <>
      <Typography
        variant="h4"
        component="span"
        sx={(theme) => ({
          width: theme.spacing(NUMBER_WIDTH),
          flexShrink: 0,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          color: numberInk,
        })}
      >
        {numberText}
      </Typography>
      <Stack sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          variant="subtitle2"
          component="span"
          noWrap
          sx={{ fontWeight: 800, color: NAME_INK[tone] }}
        >
          {name}
        </Typography>
        {metaLine}
      </Stack>
    </>
  );
};
