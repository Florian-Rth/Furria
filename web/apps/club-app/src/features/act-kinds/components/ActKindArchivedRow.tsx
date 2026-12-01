import { KkButton } from '@furria/ui/KkButton';
import { KkHubRow } from '@furria/ui/KkHubRow';
import type { FC } from 'react';
import { OWN_KIND_META, RESTORE_LABEL, toRestoreAriaLabel } from '../act-kinds-copy';
import { useRestoreActKindMutation } from '../api';
import type { ActKind } from '../schemas';

interface ActKindArchivedRowProps {
  kind: ActKind;
}

export const ActKindArchivedRow: FC<ActKindArchivedRowProps> = ({ kind }) => {
  const restore = useRestoreActKindMutation();
  const restoreKind = (): void => {
    restore.mutate({ actKindId: kind.actKindId, name: kind.name });
  };
  const action = (
    <KkButton
      size="small"
      variant="outlined"
      ariaLabel={toRestoreAriaLabel(kind.name)}
      loading={restore.isPending}
      onClick={restoreKind}
    >
      {RESTORE_LABEL}
    </KkButton>
  );

  return <KkHubRow label={kind.name} icon="archive" meta={OWN_KIND_META} action={action} />;
};
