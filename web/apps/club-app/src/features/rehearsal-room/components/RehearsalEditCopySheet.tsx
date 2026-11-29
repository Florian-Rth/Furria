import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { COPY_FROM_TITLE, FORMATION_RAIL_LABEL } from '../edit-copy';
import { useFormationCopy } from '../hooks/use-formation-copy';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditStills } from './RehearsalEditStills';

export const RehearsalEditCopySheet: FC = () => {
  const copy = useFormationCopy();

  return (
    <KkBottomDrawer
      open={copy.open}
      label={COPY_FROM_TITLE}
      closeLabel={CLOSE_LABEL}
      onClose={copy.close}
    >
      <KkRehearsalEditor.Sheet>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={COPY_FROM_TITLE} />
          <KkRehearsalEditor.Fact text={copy.scope} />
        </KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Rail label={FORMATION_RAIL_LABEL}>
          <RehearsalEditStills stills={copy.sources} />
        </KkRehearsalEditor.Rail>
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
