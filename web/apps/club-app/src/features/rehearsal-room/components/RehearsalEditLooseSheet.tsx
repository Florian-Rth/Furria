import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { LOOSE_TITLE } from '../edit-copy';
import type { EditorLoose } from '../hooks/use-loose-steps';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditLooseSheetProps {
  loose: EditorLoose;
}

export const RehearsalEditLooseSheet: FC<RehearsalEditLooseSheetProps> = ({ loose }) => {
  const rows = loose.rows.map((row) => (
    <KkRehearsalEditor.Loose
      key={row.key}
      title={row.title}
      meta={row.meta}
      bringBack={row.bringBack}
      remove={row.remove}
      busy={loose.busy}
    />
  ));

  return (
    <KkBottomDrawer
      open={loose.listOpen}
      label={LOOSE_TITLE}
      closeLabel={CLOSE_LABEL}
      onClose={loose.closeList}
    >
      <KkRehearsalEditor.Sheet>
        <KkRehearsalEditor.List label={LOOSE_TITLE}>{rows}</KkRehearsalEditor.List>
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
