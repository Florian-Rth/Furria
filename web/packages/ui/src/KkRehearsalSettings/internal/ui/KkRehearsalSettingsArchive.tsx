import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { KkButton } from '../../../KkButton';
import type { KkSx } from '../../../kk-sx';

interface KkRehearsalSettingsArchiveProps {
  label: string;
  busy: boolean;
  onArchive: () => void;
  sx?: KkSx;
}

export const KkRehearsalSettingsArchive: FC<KkRehearsalSettingsArchiveProps> = ({
  label,
  busy,
  onArchive,
  sx,
}) => (
  <Stack sx={[{ alignItems: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}>
    <KkButton size="small" variant="text" tone="danger" loading={busy} onClick={onArchive}>
      {label}
    </KkButton>
  </Stack>
);
