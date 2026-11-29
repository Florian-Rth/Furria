import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { blueInkOf } from '../../../internal/blue-ink';

interface KkRehearsalEditorValueProps {
  label: string;
  value: string;
  active?: boolean;
}

export const KkRehearsalEditorValue: FC<KkRehearsalEditorValueProps> = ({
  label,
  value,
  active = false,
}) => (
  <Stack
    data-active={active}
    sx={(theme) => ({
      minWidth: 0,
      '&[data-active="true"]': blueInkOf(theme),
    })}
  >
    <Typography
      component="span"
      variant="caption"
      noWrap
      sx={{ color: active ? 'inherit' : 'text.secondary', fontWeight: 700 }}
    >
      {label}
    </Typography>
    <Typography
      component="span"
      variant="subtitle2"
      noWrap
      sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'inherit' }}
    >
      {value}
    </Typography>
  </Stack>
);
