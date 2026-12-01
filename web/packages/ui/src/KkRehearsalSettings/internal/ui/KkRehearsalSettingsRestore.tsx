import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { KkButton } from '../../../KkButton';
import { KkMeta } from '../../../KkMeta';
import type { KkSx } from '../../../kk-sx';

interface KkRehearsalSettingsRestoreProps {
  note: string;
  label: string;
  busy: boolean;
  onRestore: () => void;
  sx?: KkSx;
}

export const KkRehearsalSettingsRestore: FC<KkRehearsalSettingsRestoreProps> = ({
  note,
  label,
  busy,
  onRestore,
  sx,
}) => (
  <Stack sx={[{ alignItems: 'center', gap: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}>
    <KkMeta>{note}</KkMeta>
    <KkButton variant="contained" loading={busy} onClick={onRestore}>
      {label}
    </KkButton>
  </Stack>
);
