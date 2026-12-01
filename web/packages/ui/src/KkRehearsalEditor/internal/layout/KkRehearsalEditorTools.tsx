import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { IN_PANEL } from '../editor-panel';

interface KkRehearsalEditorToolsProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorTools: FC<KkRehearsalEditorToolsProps> = ({ label, children }) => (
  <Stack
    role="group"
    aria-label={label}
    sx={{
      flexShrink: 0,
      minHeight: '5.75rem',
      gap: 0.75,
      justifyContent: 'flex-end',
      [IN_PANEL]: {
        flex: '1 1 0',
        minHeight: 0,
        gap: 1.25,
        justifyContent: 'flex-start',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
      },
    }}
  >
    {children}
  </Stack>
);
