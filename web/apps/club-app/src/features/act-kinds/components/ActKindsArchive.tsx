import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { ARCHIVED_KINDS_TITLE } from '../act-kinds-copy';
import type { ActKind } from '../schemas';
import { ActKindArchivedRow } from './ActKindArchivedRow';

interface ActKindsArchiveProps {
  kinds: readonly ActKind[];
}

export const ActKindsArchive: FC<ActKindsArchiveProps> = ({ kinds }) => {
  if (kinds.length === 0) {
    return null;
  }

  const rows = kinds.map((kind) => <ActKindArchivedRow key={kind.actKindId} kind={kind} />);

  return (
    <KkPanelSection title={ARCHIVED_KINDS_TITLE}>
      <KkPanel>{rows}</KkPanel>
    </KkPanelSection>
  );
};
