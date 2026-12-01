import { KkNote } from '@furria/ui/KkNote';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import type { ActKind } from '../schemas';
import { ActKindRow } from './ActKindRow';

interface ActKindsSectionProps {
  title: string;
  kinds: readonly ActKind[];
  emptyNote: string;
  landing: string;
  highlightedKey: string | null;
}

export const ActKindsSection: FC<ActKindsSectionProps> = ({
  title,
  kinds,
  emptyNote,
  landing,
  highlightedKey,
}) => {
  const rows = kinds.map((kind) => (
    <ActKindRow key={kind.actKindId} kind={kind} highlightedKey={highlightedKey} />
  ));
  const body = kinds.length === 0 ? <KkNote>{emptyNote}</KkNote> : <KkPanel>{rows}</KkPanel>;

  return (
    <KkPanelSection title={title} landing={landing}>
      {body}
    </KkPanelSection>
  );
};
