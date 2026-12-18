import { KkPhoto } from '@furria/ui/KkPhoto';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_CHAPTER_SHEET_COPY } from '../../../../pin-sheet-copy';
import type { FilmChapterRow } from '../logic/use-film-chapters';

interface PinChapterRowProps {
  row: FilmChapterRow;
}

const STATUS = {
  current: PIN_CHAPTER_SHEET_COPY.current,
  seen: PIN_CHAPTER_SHEET_COPY.seen,
  ahead: '',
} as const;

const STILL_RATIO = '16 / 9';

export const PinChapterRow: FC<PinChapterRowProps> = ({ row }) => {
  const image = row.still === null ? null : { src: row.still.src };
  const status = STATUS[row.state];
  const current = row.state === 'current' ? 'true' : undefined;

  return (
    <ButtonBase
      aria-current={current}
      data-chapter-state={row.state}
      onClick={row.onChoose}
      sx={(theme) => ({
        width: '100%',
        minHeight: theme.spacing(11),
        p: 1,
        gap: 2,
        justifyContent: 'flex-start',
        textAlign: 'left',
        borderRadius: theme.spacing(1.5),
        color: 'text.primary',
        '&[data-chapter-state="current"]': { bgcolor: 'action.selected' },
        '&:hover': { bgcolor: 'action.hover' },
        '&:focus-visible': {
          outline: `${theme.spacing(0.375)} solid var(--mui-palette-text-primary)`,
          outlineOffset: theme.spacing(0.25),
        },
      })}
    >
      <Stack
        sx={(theme) => ({
          width: theme.spacing(16),
          flexShrink: 0,
          borderRadius: theme.spacing(1),
          bgcolor: 'action.hover',
        })}
      >
        <KkPhoto alt="" image={image} aspectRatio={STILL_RATIO} fit="cover" />
      </Stack>
      <Typography
        variant="h2"
        component="span"
        sx={(theme) => ({
          minWidth: theme.spacing(4),
          flexShrink: 0,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          color: 'text.secondary',
          lineHeight: 1,
        })}
      >
        {row.number}
      </Typography>
      <Stack sx={{ gap: 0.75, minWidth: 0 }}>
        <Typography variant="h3" component="span" sx={{ lineHeight: 1.1 }}>
          {row.name}
        </Typography>
        <Typography variant="body1" component="span" sx={{ color: 'text.secondary' }}>
          {status}
        </Typography>
      </Stack>
    </ButtonBase>
  );
};
