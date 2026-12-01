import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { KkIcon } from '../../../KkIcon';
import { FIELD_ROW_HEIGHT } from '../settings-paint';
import { KkRehearsalSettingsFieldText } from './KkRehearsalSettingsFieldText';

interface KkRehearsalSettingsFieldButtonProps {
  label: string;
  value: string;
  onOpen: () => void;
}

export const KkRehearsalSettingsFieldButton: FC<KkRehearsalSettingsFieldButtonProps> = ({
  label,
  value,
  onOpen,
}) => (
  <Box component="li">
    <ButtonBase
      onClick={onOpen}
      sx={[
        rehearsalReach,
        (theme) => ({
          width: '100%',
          justifyContent: 'flex-start',
          gap: 1.5,
          minHeight: theme.spacing(FIELD_ROW_HEIGHT),
          pl: 1.75,
          pr: 1.25,
        }),
      ]}
    >
      <KkRehearsalSettingsFieldText label={label} value={value} />
      <KkIcon name="chevron" size="small" sx={{ color: 'text.disabled' }} />
    </ButtonBase>
  </Box>
);
