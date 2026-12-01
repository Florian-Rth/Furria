import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalCard } from '../../../internal/rehearsal-paint';

interface KkRehearsalEditorPanelProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorPanel: FC<KkRehearsalEditorPanelProps> = ({ label, children }) => (
  <Grid size={4} component="aside" aria-label={label} sx={{ height: '100%', minWidth: 0 }}>
    <Stack
      data-kk-rehearsal-panel
      sx={{ ...rehearsalCard, height: '100%', minHeight: 0, gap: 1.25, p: 1.5 }}
    >
      {children}
    </Stack>
  </Grid>
);
