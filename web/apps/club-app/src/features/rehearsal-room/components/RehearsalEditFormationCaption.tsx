import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FORMATION_CLOSE } from '../edit-copy';
import type { FormationTools } from '../hooks/use-formation-tools';

interface RehearsalEditFormationCaptionProps {
  tools: FormationTools;
}

export const RehearsalEditFormationCaption: FC<RehearsalEditFormationCaptionProps> = ({
  tools,
}) => (
  <KkRehearsalEditor.Caption>
    <KkRehearsalEditor.Close label={FORMATION_CLOSE} onPress={tools.leave} />
    <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
    <KkRehearsalEditor.Fact text={tools.fact} />
  </KkRehearsalEditor.Caption>
);
