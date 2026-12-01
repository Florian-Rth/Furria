import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface KkRehearsalSettingsFieldTextProps {
  label: string;
  value: string;
}

export const KkRehearsalSettingsFieldText: FC<KkRehearsalSettingsFieldTextProps> = ({
  label,
  value,
}) => (
  <>
    <Typography variant="subtitle2" component="span" sx={{ flexShrink: 0, fontWeight: 800 }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      component="span"
      noWrap
      sx={{ flexGrow: 1, minWidth: 0, textAlign: 'right', fontWeight: 600 }}
    >
      {value}
    </Typography>
  </>
);
