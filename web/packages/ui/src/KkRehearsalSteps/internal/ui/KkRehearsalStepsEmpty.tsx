import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalStepsEmptyProps extends PropsWithChildren {
  title: string;
}

export const KkRehearsalStepsEmpty: FC<KkRehearsalStepsEmptyProps> = ({ title, children }) => (
  <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 1.75, py: 6, px: 5 }}>
    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
      {title}
    </Typography>
    {children}
  </Stack>
);
