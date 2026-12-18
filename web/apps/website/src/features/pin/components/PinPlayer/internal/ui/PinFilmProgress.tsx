import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PIN_GOLD } from '../../../../pin-palette';
import { useFilmProgress } from '../logic/use-film-progress';

export const PinFilmProgress: FC = () => {
  const { segments, barRef } = useFilmProgress();

  return (
    <Stack ref={barRef} aria-hidden direction="row" sx={{ gap: 0.75 }}>
      {segments.map((segment) => (
        <Box
          key={segment.key}
          data-segment={segment.state}
          sx={(theme) => ({
            position: 'relative',
            flex: 1,
            height: theme.spacing(0.5),
            borderRadius: theme.spacing(0.25),
            bgcolor: 'action.selected',
            '&::after': {
              content: '""',
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              bgcolor: PIN_GOLD,
              transformOrigin: 'left center',
              transform: 'scaleX(0)',
            },
            '&[data-segment="done"]::after': { transform: 'scaleX(1)' },
            '&[data-segment="current"]::after': { transform: 'scaleX(var(--pin-chapter-p, 0))' },
          })}
        />
      ))}
    </Stack>
  );
};
