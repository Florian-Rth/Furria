import Tooltip from '@mui/material/Tooltip';
import type { FC } from 'react';
import { KkIconButton } from '../../../KkIconButton';

interface KkLiveDeskTakeOutProps {
  hint: string;
  label: string;
  disabled: boolean;
  onSelect: () => void;
}

export const KkLiveDeskTakeOut: FC<KkLiveDeskTakeOutProps> = ({
  hint,
  label,
  disabled,
  onSelect,
}) => (
  <Tooltip title={hint}>
    <span>
      <KkIconButton
        label={label}
        icon="close"
        size="small"
        disabled={disabled}
        onClick={onSelect}
        sx={{ color: 'text.secondary' }}
      />
    </span>
  </Tooltip>
);
