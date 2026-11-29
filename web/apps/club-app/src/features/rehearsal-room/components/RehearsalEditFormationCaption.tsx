import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkSelectionChip } from '@furria/ui/KkSelectionChip';
import type { FC } from 'react';
import { FORMATION_CLOSE, SELECTION_CLEAR } from '../edit-copy';
import type { FormationTools } from '../hooks/use-formation-tools';

interface RehearsalEditFormationCaptionProps {
  tools: FormationTools;
}

export const RehearsalEditFormationCaption: FC<RehearsalEditFormationCaptionProps> = ({
  tools,
}) => {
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
    <KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Close label={FORMATION_CLOSE} onPress={tools.leave} />
      <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
      {side}
    </KkRehearsalEditor.Caption>
  );
};
