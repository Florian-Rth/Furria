import { KkChip } from '@furria/ui/KkChip';
import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingTileView } from '../landing-view';
import { linkPropsOf } from '../rehearsal-link-props';

interface RehearsalLandingTileProps {
  tile: LandingTileView;
}

export const RehearsalLandingTile: FC<RehearsalLandingTileProps> = ({ tile }) => {
  const link = linkPropsOf(tile.link);
  const chip =
    tile.chip === null ? null : (
      <KkChip tone={tile.chip.tone} size="small">
        {tile.chip.label}
      </KkChip>
    );

  return (
    <KkRehearsalLanding.Cell>
      <KkRehearsalLanding.Tile
        eyebrow={tile.eyebrow}
        value={tile.value}
        foot={tile.foot}
        link={link}
      >
        {chip}
      </KkRehearsalLanding.Tile>
    </KkRehearsalLanding.Cell>
  );
};
