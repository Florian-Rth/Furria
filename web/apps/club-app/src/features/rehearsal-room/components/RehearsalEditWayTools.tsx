import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkSelectionChip } from '@furria/ui/KkSelectionChip';
import type { FC } from 'react';
import { SELECTION_CLEAR, STRAIGHT_WAY, WAY_CLOSE, WAY_TOOLS_LABEL } from '../edit-copy';
import { useWayTools } from '../hooks/use-way-tools';

export const RehearsalEditWayTools: FC = () => {
  const tools = useWayTools();
  const side =
    tools.picked === null ? (
      <KkRehearsalEditor.Fact text={tools.fact.text} tone={tools.fact.tone} />
    ) : (
      <KkSelectionChip
        text={tools.picked.text}
        clearLabel={SELECTION_CLEAR}
        onClear={tools.picked.clear}
      />
    );
  const note =
    tools.note === null ? null : <KkRehearsalEditor.Note text={tools.note} tone="blue" />;

  return (
    <KkRehearsalEditor.Tools label={WAY_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={WAY_CLOSE} onPress={tools.leave} />
        <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
        {side}
      </KkRehearsalEditor.Caption>
      {note}
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="straightWay"
          text={STRAIGHT_WAY}
          disabled={tools.straightLocked}
          onPress={tools.straighten}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
