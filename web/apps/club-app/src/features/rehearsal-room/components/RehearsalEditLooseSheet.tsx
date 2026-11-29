import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { LOOSE_TITLE } from '../edit-copy';
import type { EditorLoose } from '../hooks/use-loose-steps';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditLooseList } from './RehearsalEditLooseList';

interface RehearsalEditLooseSheetProps {
  open: boolean;
  loose: EditorLoose;
}

export const RehearsalEditLooseSheet: FC<RehearsalEditLooseSheetProps> = ({ open, loose }) => (
  <KkBottomDrawer
    open={open}
    label={LOOSE_TITLE}
    closeLabel={CLOSE_LABEL}
    onClose={loose.closeList}
  >
    <KkRehearsalEditor.Sheet>
      <RehearsalEditLooseList loose={loose} />
    </KkRehearsalEditor.Sheet>
  </KkBottomDrawer>
);
