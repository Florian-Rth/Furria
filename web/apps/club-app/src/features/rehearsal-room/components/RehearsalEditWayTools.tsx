import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  BACK_TO_FORMATION,
  DONE,
  STRAIGHT_WAY,
  WAY_RAIL_LABEL,
  WAY_TOOLS_LABEL,
} from '../edit-copy';
import { useWayTools } from '../hooks/use-way-tools';
import { RehearsalEditSelection } from './RehearsalEditSelection';
import { RehearsalEditStills } from './RehearsalEditStills';

export const RehearsalEditWayTools: FC = () => {
  const tools = useWayTools();

  return (
    <KkRehearsalEditor.Tools label={WAY_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
        <KkRehearsalEditor.Fact text={tools.fact.text} tone={tools.fact.tone} />
        <KkRehearsalEditor.Leave
          text={DONE}
          label={BACK_TO_FORMATION}
          kind="done"
          onPress={tools.leave}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Rail label={WAY_RAIL_LABEL}>
        <RehearsalEditStills stills={tools.stills} />
      </KkRehearsalEditor.Rail>
      <RehearsalEditSelection />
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
