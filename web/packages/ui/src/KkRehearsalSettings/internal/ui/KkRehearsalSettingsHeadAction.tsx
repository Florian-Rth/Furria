import type { FC } from 'react';
import { KkButton } from '../../../KkButton';

interface KkRehearsalSettingsHeadActionProps {
  label: string;
  disabled: boolean;
  onSelect: () => void;
}

export const KkRehearsalSettingsHeadAction: FC<KkRehearsalSettingsHeadActionProps> = ({
  label,
  disabled,
  onSelect,
}) => (
  <KkButton size="small" variant="text" disabled={disabled} onClick={onSelect}>
    {label}
  </KkButton>
);
