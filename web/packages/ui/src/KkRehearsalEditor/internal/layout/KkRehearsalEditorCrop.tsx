import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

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
    }}
  >
    {children}
  </Stack>
);
