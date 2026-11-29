import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { trackEdgeOf } from '../../../KkShell/internal/track-edge';

interface KkRehearsalPracticeRootProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalPracticeRoot: FC<KkRehearsalPracticeRootProps> = ({ label, children }) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-practice
    sx={{
      position: 'relative',
      width: '100%',
      maxWidth: '48rem',
      minWidth: 0,
      height: `calc(100dvh - ${trackEdgeOf('top')} - ${trackEdgeOf('bottom')})`,
      mx: 'auto',
      gap: 1.5,
      userSelect: 'none',
      WebkitUserSelect: 'none',
      touchAction: 'manipulation',
    }}
  >
    {children}
  </Stack>
);
