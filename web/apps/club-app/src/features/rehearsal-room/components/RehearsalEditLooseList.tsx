import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { LOOSE_TITLE } from '../edit-copy';
import type { EditorLoose } from '../hooks/use-loose-steps';

interface RehearsalEditLooseListProps {
  loose: EditorLoose;
}

export const RehearsalEditLooseList: FC<RehearsalEditLooseListProps> = ({ loose }) => {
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

  return <KkRehearsalEditor.List label={LOOSE_TITLE}>{rows}</KkRehearsalEditor.List>;
};
