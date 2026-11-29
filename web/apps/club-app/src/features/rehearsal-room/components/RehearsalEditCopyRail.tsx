import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FORMATION_RAIL_LABEL } from '../edit-copy';
import { useFormationCopy } from '../hooks/use-formation-copy';
import { RehearsalEditStills } from './RehearsalEditStills';

export const RehearsalEditCopyRail: FC = () => {
  const copy = useFormationCopy();

  return (
    <KkRehearsalEditor.Rail label={FORMATION_RAIL_LABEL}>
      <RehearsalEditStills stills={copy.sources} />
    </KkRehearsalEditor.Rail>
  );
};
