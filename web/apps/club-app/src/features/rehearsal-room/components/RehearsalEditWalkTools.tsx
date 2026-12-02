import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  BACK_TO_FORMATION,
  DONE,
  NOT_WALKING,
  WALK_RAIL_LABEL,
  WALK_TOOLS_LABEL,
} from '../edit-copy';
import { useWalkTools } from '../hooks/use-walk-tools';
import { RehearsalEditSelection } from './RehearsalEditSelection';
import { RehearsalEditStills } from './RehearsalEditStills';

export const RehearsalEditWalkTools: FC = () => {
  const tools = useWalkTools();
  const { start, end, removeWalk } = tools;

  return (
    <KkRehearsalEditor.Tools label={WALK_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
        <KkRehearsalEditor.Fact text={tools.fact} tone="blue" />
        <KkRehearsalEditor.Leave
          text={DONE}
          label={BACK_TO_FORMATION}
          kind="done"
          onPress={tools.leave}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Rail label={WALK_RAIL_LABEL}>
        <RehearsalEditStills stills={tools.stills} />
      </KkRehearsalEditor.Rail>
      <RehearsalEditSelection />
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Shift
          text={start.text}
          label={start.label}
          earlier={start.earlier}
          later={start.later}
        />
        <KkRehearsalEditor.Shift
          text={end.text}
          label={end.label}
          earlier={end.earlier}
          later={end.later}
        />
        <KkRehearsalEditor.Tile
          icon="noWalk"
          text={NOT_WALKING}
          disabled={removeWalk.locked}
          onPress={removeWalk.press}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
