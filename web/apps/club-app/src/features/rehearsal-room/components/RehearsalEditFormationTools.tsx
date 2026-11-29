import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkSelectionChip } from '@furria/ui/KkSelectionChip';
import type { FC } from 'react';
import {
  COPY_FROM,
  FORMATION_CLOSE,
  FORMATION_MORE,
  FORMATION_RAIL_LABEL,
  FORMATION_TOOLS_LABEL,
  SELECTION_CLEAR,
  SHAPES,
  WAY,
} from '../edit-copy';
import { useFormationTools } from '../hooks/use-formation-tools';
import { RehearsalEditStills } from './RehearsalEditStills';

export const RehearsalEditFormationTools: FC = () => {
  const tools = useFormationTools();
  const side =
    tools.picked === null ? (
      <KkRehearsalEditor.Fact text={tools.fact} />
    ) : (
      <KkSelectionChip
        text={tools.picked.text}
        clearLabel={SELECTION_CLEAR}
        onClear={tools.picked.clear}
      />
    );

  return (
    <KkRehearsalEditor.Tools label={FORMATION_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={FORMATION_CLOSE} onPress={tools.leave} />
        <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
        {side}
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Rail label={FORMATION_RAIL_LABEL}>
        <RehearsalEditStills stills={tools.stills} />
      </KkRehearsalEditor.Rail>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="shapes"
          text={SHAPES}
          emphasis="main"
          disabled={tools.shapesLocked}
          onPress={tools.openShapes}
        />
        <KkRehearsalEditor.Tile
          icon="copy"
          text={COPY_FROM}
          disabled={tools.copyLocked}
          onPress={tools.openCopy}
        />
        <KkRehearsalEditor.Tile
          icon="way"
          text={WAY}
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
