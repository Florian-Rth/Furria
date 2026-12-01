import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkPillButton } from '@furria/ui/KkPillButton';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { HISTORY_TITLE, VERSIONS_LABEL } from '../edit-copy';
import { useEditorHistory } from '../hooks/use-editor-history';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditHistorySheetProps {
  open: boolean;
  onClose: () => void;
}

export const RehearsalEditHistorySheet: FC<RehearsalEditHistorySheetProps> = ({
  open,
  onClose,
}) => {
  const history = useEditorHistory(open, onClose);
  const note =
    history.note === null ? null : <KkRehearsalEditor.Note text={history.note} tone="quiet" />;
  const rows = history.rows.map((row) => (
    <KkRehearsalEditor.Version key={row.key} title={row.title} meta={row.meta} mark={row.mark} />
  ));
  const list =
    rows.length === 0 ? null : (
      <KkRehearsalEditor.List label={VERSIONS_LABEL}>{rows}</KkRehearsalEditor.List>
    );
  const older =
    history.olderText === null ? null : (
      <KkPillButton
        text={history.olderText}
        glyph="history"
        disabled={history.loadingOlder}
        onPress={history.loadOlder}
      />
    );

  return (
    <KkBottomDrawer open={open} label={HISTORY_TITLE} closeLabel={CLOSE_LABEL} onClose={onClose}>
      <KkRehearsalEditor.Sheet>
        {note}
        {list}
        {older}
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
