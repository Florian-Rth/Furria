import type { KkIconName } from '@furria/ui/KkIcon';
import { KkIconButton } from '@furria/ui/KkIconButton';
import type { FC } from 'react';

interface RehearsalStepNavProps {
  label: string;
  icon: KkIconName;
  onSelect: (() => void) | null;
}

export const RehearsalStepNav: FC<RehearsalStepNavProps> = ({ label, icon, onSelect }) => {
  if (onSelect === null) {
    return <KkIconButton label={label} icon={icon} disabled />;
  }

  return <KkIconButton label={label} icon={icon} onClick={onSelect} />;
};
