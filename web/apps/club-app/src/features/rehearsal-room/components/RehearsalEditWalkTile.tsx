import type { KkRehearsalEditorTileWidth } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import type { FormationWalkTile } from '../hooks/use-formation-tools';

interface RehearsalEditWalkTileProps {
  walk: FormationWalkTile;
  width?: KkRehearsalEditorTileWidth;
}

export const RehearsalEditWalkTile: FC<RehearsalEditWalkTileProps> = ({
  walk,
  width = 'share',
}) => (
  <KkRehearsalEditor.Tile
    icon="walk"
    text={walk.text}
    width={width}
    disabled={walk.locked}
    onPress={walk.press}
  />
);
