import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';

interface KkRehearsalEditorChipsProps extends PropsWithChildren {
  label: string;
  end?: ReactNode;
}

export const KkRehearsalEditorChips: FC<KkRehearsalEditorChipsProps> = ({
  label,
  end = null,
  children,
}) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={{ flexShrink: 0, minWidth: 0, alignItems: 'center', gap: 0.75 }}
  >
    {children}
    <Stack
      direction="row"
      sx={{ flex: 1, minWidth: 0, justifyContent: 'flex-end', '&& > *': { maxWidth: '100%' } }}
    >
      {end}
    </Stack>
  </Stack>
);
