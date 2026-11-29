import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { IN_PANEL } from '../editor-panel';

interface KkRehearsalEditorCropProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorCrop: FC<KkRehearsalEditorCropProps> = ({ label, children }) => (
  <Stack
    role="group"
    aria-label={label}
    sx={{
      position: 'absolute',
      inset: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1.25,
      p: 1.5,
      overflowY: 'auto',
      [IN_PANEL]: { position: 'static', flexShrink: 0, p: 0, overflowY: 'visible' },
    }}
  >
    {children}
  </Stack>
);
