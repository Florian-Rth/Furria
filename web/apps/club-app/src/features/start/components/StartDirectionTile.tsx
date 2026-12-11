import { KkStartTile } from '@furria/ui/KkStartTile';
import type { FC } from 'react';
import type { StartDirectionTileView } from '../hooks/use-start-direction-tile';

const DIRECTION_TILE_ORDER = 0;

interface StartDirectionTileProps {
  tile: StartDirectionTileView;
}

export const StartDirectionTile: FC<StartDirectionTileProps> = ({ tile }) => (
  <KkStartTile label={tile.label} order={DIRECTION_TILE_ORDER}>
    <KkStartTile.Head icon="live" label={tile.head} reach={tile.reach} />
    <KkStartTile.Line title={tile.title} meta={tile.meta} />
  </KkStartTile>
);
