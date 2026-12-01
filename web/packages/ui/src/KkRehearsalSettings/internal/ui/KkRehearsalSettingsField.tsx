import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { FIELD_ROW_HEIGHT } from '../settings-paint';
import { KkRehearsalSettingsFieldText } from './KkRehearsalSettingsFieldText';

interface KkRehearsalSettingsFieldProps {
  label: string;
  value: string;
}

export const KkRehearsalSettingsField: FC<KkRehearsalSettingsFieldProps> = ({ label, value }) => (
  <Box component="li">
    <Stack
      direction="row"
      sx={(theme) => ({
        alignItems: 'center',
        gap: 1.5,
        minHeight: theme.spacing(FIELD_ROW_HEIGHT),
        px: 1.75,
      })}
    >
      <KkRehearsalSettingsFieldText label={label} value={value} />
    </Stack>
  </Box>
);
