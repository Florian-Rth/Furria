import { KkStartTile } from '@furria/ui/KkStartTile';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { StartLiveTileView } from '../hooks/use-start-live-tile';

const LIVE_TILE_ORDER = 0;

interface StartLiveTileProps {
  tile: StartLiveTileView;
}

export const StartLiveTile: FC<StartLiveTileProps> = ({ tile }) => {
  const lines = tile.lines.map((line) => (
    <KkStartTile.Line key={line.key} title={line.title} meta={line.meta} />
  ));

  return (
    <KkStartTile label={tile.label} order={LIVE_TILE_ORDER} attention={tile.calledOwn}>
      <KkStartTile.Head icon="live" label={tile.head} reach={tile.reach} />
      <Stack sx={{ gap: 1, minWidth: 0 }}>{lines}</Stack>
    </KkStartTile>
  );
};
