import Stack from '@mui/material/Stack';
import type { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { PinFilmCard } from '../../../../film/film-types';

interface PinStoryCardProps {
  card: PinFilmCard;
}

const TEXT_SX = { textWrap: 'balance', width: 'fit-content', maxWidth: '100%' } as const;
const EYEBROW_SX = [TEXT_SX, { color: 'text.secondary' }];
const HEADLINE_SX = [TEXT_SX, { lineHeight: 1 }];
const LINE_SX = [TEXT_SX, { maxWidth: (theme: Theme) => theme.spacing(60) }];

export const PinStoryCard: FC<PinStoryCardProps> = ({ card }) => {
  const eyebrow =
    card.eyebrow === undefined ? null : (
      <Typography variant="subtitle2" component="p" sx={EYEBROW_SX}>
        {card.eyebrow}
      </Typography>
    );
  const headline =
    card.headline === undefined ? null : (
      <Typography variant="display" component="p" sx={HEADLINE_SX}>
        {card.headline}
      </Typography>
    );
  const poster =
    card.poster === undefined ? null : (
      <Typography variant="poster" component="p" sx={TEXT_SX}>
        {card.poster}
      </Typography>
    );
  const line =
    card.line === undefined ? null : (
      <Typography variant="subtitle1" component="p" sx={LINE_SX}>
        {card.line}
      </Typography>
    );

  return (
    <Stack
      sx={(theme) => ({
        gap: 1.5,
        alignItems: 'var(--copy-items, flex-start)',
        minWidth: 0,
        '@keyframes pin-card-in': {
          from: { opacity: 0, transform: `translateY(${theme.spacing(1)})` },
          to: { opacity: 1, transform: 'none' },
        },
        animation: 'pin-card-in 0.6s ease both',
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      })}
    >
      {eyebrow}
      {headline}
      {poster}
      {line}
    </Stack>
  );
};
