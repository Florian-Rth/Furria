import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalScreen } from '../../../internal/rehearsal-screen';

export type KkRehearsalEditorLayout = 'column' | 'split';

interface KkRehearsalEditorRootProps extends PropsWithChildren {
  label: string;
  layout?: KkRehearsalEditorLayout;
}

export const KkRehearsalEditorRoot: FC<KkRehearsalEditorRootProps> = ({
  label,
  layout = 'column',
  children,
}) =>
  layout === 'split' ? (
    <Grid
      container
      component="section"
      aria-label={label}
      columnSpacing={2}
      data-kk-rehearsal-editor
      sx={{ ...rehearsalScreen, maxWidth: 'none', flexWrap: 'nowrap' }}
    >
      {children}
    </Grid>
  ) : (
    <Stack
      component="section"
      aria-label={label}
      data-kk-rehearsal-editor
      sx={{ ...rehearsalScreen, gap: 1.25 }}
    >
      {children}
    </Stack>
  );
