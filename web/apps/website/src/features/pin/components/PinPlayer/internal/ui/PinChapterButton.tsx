import ViewListIcon from '@mui/icons-material/ViewListOutlined';
import Button from '@mui/material/Button';
import type { FC } from 'react';
import { PIN_PLAYER_COPY } from '../../../../pin-player-copy';
import { useFilmPlayer } from '../logic/film-player-context';

export const PinChapterButton: FC = () => {
  const { sheets } = useFilmPlayer();

  return (
    <Button
      variant="text"
      color="inherit"
      startIcon={<ViewListIcon />}
      onClick={sheets.openChapters}
      sx={(theme) => ({
        minHeight: theme.spacing(6),
        px: 1.5,
        typography: 'subtitle1',
        color: 'text.primary',
        '[data-pin-mode="ready"] &': { visibility: 'hidden' },
        '&:focus-visible': {
          outline: `${theme.spacing(0.375)} solid var(--mui-palette-common-white)`,
          outlineOffset: theme.spacing(0.5),
        },
      })}
    >
      {PIN_PLAYER_COPY.chapters}
    </Button>
  );
};
