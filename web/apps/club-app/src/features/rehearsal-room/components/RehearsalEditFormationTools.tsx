import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  COPY_FROM,
  FORMATION_MORE,
  FORMATION_RAIL_LABEL,
  FORMATION_TOOLS_LABEL,
  SHAPES,
  WAY,
} from '../edit-copy';
import { useFormationTools } from '../hooks/use-formation-tools';
import { RehearsalEditFormationCaption } from './RehearsalEditFormationCaption';
import { RehearsalEditSelection } from './RehearsalEditSelection';
import { RehearsalEditStills } from './RehearsalEditStills';
import { RehearsalEditWalkTile } from './RehearsalEditWalkTile';

export const RehearsalEditFormationTools: FC = () => {
  const tools = useFormationTools();

  return (
    <KkRehearsalEditor.Tools label={FORMATION_TOOLS_LABEL}>
      <RehearsalEditFormationCaption tools={tools} />
      <KkRehearsalEditor.Rail label={FORMATION_RAIL_LABEL}>
        <RehearsalEditStills stills={tools.stills} />
      </KkRehearsalEditor.Rail>
      <RehearsalEditSelection />
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="shapes"
          text={SHAPES}
          emphasis="main"
          width="content"
          disabled={tools.shapesLocked}
          onPress={tools.openShapes}
        />
        <KkRehearsalEditor.Tile
          icon="copy"
          text={COPY_FROM}
          width="content"
          disabled={tools.copyLocked}
          onPress={tools.openCopy}
        />
        <RehearsalEditWalkTile walk={tools.walk} width="content" />
        <KkRehearsalEditor.Tile
          icon="way"
          text={WAY}
          width="content"
          disabled={tools.wayLocked}
          onPress={tools.openWay}
        />
        <KkRehearsalEditor.More
          label={FORMATION_MORE}
          open={tools.menuOpen}
          onPress={tools.openMenu}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
