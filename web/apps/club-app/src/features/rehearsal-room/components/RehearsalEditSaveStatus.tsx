import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkScreenStatus } from '@furria/ui/KkScreenStatus';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { saveLabelOf, saveTextOf } from '../edit-copy';

export const RehearsalEditSaveStatus: FC = () => {
  const { save } = useEditor();
  const text = saveTextOf(save.status);
  const label = saveLabelOf(save.status);

  return (
    <KkScreenStatus>
      <KkRehearsalEditor.Saved state={save.status} text={text} label={label} onRetry={save.retry} />
    </KkScreenStatus>
  );
};
