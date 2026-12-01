import type { FC } from 'react';
import { KkButton } from '../../../KkButton';

interface KkRehearsalSettingsSwapProps {
  label: string;
  ariaLabel: string;
  disabled: boolean;
  onSwap: () => void;
}

export const KkRehearsalSettingsSwap: FC<KkRehearsalSettingsSwapProps> = ({
  label,
  ariaLabel,
  disabled,
  onSwap,
}) => (
  <KkButton
    size="small"
    variant="outlined"
    disabled={disabled}
    ariaLabel={ariaLabel}
    onClick={onSwap}
  >
    {label}
  </KkButton>
);
