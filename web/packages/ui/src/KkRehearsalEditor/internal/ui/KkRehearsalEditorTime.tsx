import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface KkRehearsalEditorTimeProps {
  label: string;
  time: string;
  beat: string | null;
}

export const KkRehearsalEditorTime: FC<KkRehearsalEditorTimeProps> = ({ label, time, beat }) => {
  const count =
    beat === null ? null : (
      <Typography
        component="span"
        variant="caption"
        noWrap
        sx={{ fontWeight: 800, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
      >
        {beat}
      </Typography>
    );

  return (
    <Stack
      role="group"
      aria-label={label}
      sx={{ flexShrink: 0, minWidth: '6.5rem', alignItems: 'flex-end', pr: 1 }}
    >
      <Typography
        component="span"
        variant="h4"
        sx={{ lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}
      >
        {time}
      </Typography>
      {count}
    </Stack>
  );
};
