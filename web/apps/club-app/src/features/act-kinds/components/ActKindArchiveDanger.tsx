import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import { KkWriteScreen } from '@furria/ui/KkWriteScreen';
import type { FC } from 'react';
import {
  ARCHIVE_EXPLANATION,
  ARCHIVE_EYEBROW,
  ARCHIVE_LABEL,
  CANCEL_LABEL,
  CLOSE_LABEL,
  KIND_FACT_LABEL,
  toArchiveQuestion,
} from '../act-kinds-copy';
import { useActKindArchive } from '../hooks/use-act-kind-archive';
import type { ActKind } from '../schemas';

interface ActKindArchiveDangerProps {
  kind: ActKind;
}

export const ActKindArchiveDanger: FC<ActKindArchiveDangerProps> = ({ kind }) => {
  const archive = useActKindArchive(kind);
  const facts = [{ label: KIND_FACT_LABEL, value: kind.name }];
  const error = archive.rejection ?? undefined;

  return (
    <>
      <KkWriteScreen.Danger label={ARCHIVE_LABEL} onSelect={archive.open} />
      <KkConfirmDialog
        open={archive.isOpen}
        onClose={archive.close}
        onConfirm={archive.submit}
        tone="danger"
        eyebrow={ARCHIVE_EYEBROW}
        question={toArchiveQuestion(kind.name)}
        explanation={ARCHIVE_EXPLANATION}
        facts={facts}
        error={error}
        confirmLabel={ARCHIVE_LABEL}
        cancelLabel={CANCEL_LABEL}
        closeLabel={CLOSE_LABEL}
        busy={archive.isSaving}
      />
    </>
  );
};
