import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';

const NUMBER_WIDTH = 4.25;

interface KkRehearsalStepHeadProps {
  number: number;
  title: string;
  context: string;
  actions: ReactNode;
}

export const KkRehearsalStepHead: FC<KkRehearsalStepHeadProps> = ({
  number,
  title,
  context,
  actions,
}) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, minWidth: 0 }}>
    <Typography
      variant="h2"
      component="span"
      sx={(theme) => ({ minWidth: theme.spacing(NUMBER_WIDTH), textAlign: 'center' })}
    >
      {number}
    </Typography>
    <Stack sx={{ flexGrow: 1, minWidth: 0, pl: 0.5 }}>
      <Typography variant="subtitle1" component="span" noWrap sx={{ fontWeight: 900 }}>
        {title}
      </Typography>
      <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: 'text.secondary' }}>
        {context}
      </Typography>
    </Stack>
    {actions}
  </Stack>
);
