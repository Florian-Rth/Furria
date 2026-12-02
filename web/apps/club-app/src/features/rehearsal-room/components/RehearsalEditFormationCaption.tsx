import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { DONE, FORMATION_CLOSE } from '../edit-copy';
import type { FormationTools } from '../hooks/use-formation-tools';

interface RehearsalEditFormationCaptionProps {
  tools: FormationTools;
}

export const RehearsalEditFormationCaption: FC<RehearsalEditFormationCaptionProps> = ({
  tools,
}) => (
  <KkRehearsalEditor.Caption>
    <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
    <KkRehearsalEditor.Fact text={tools.fact} />
    <KkRehearsalEditor.Leave
      text={DONE}
      label={FORMATION_CLOSE}
      kind="done"
      onPress={tools.leave}
    />
  </KkRehearsalEditor.Caption>
);
