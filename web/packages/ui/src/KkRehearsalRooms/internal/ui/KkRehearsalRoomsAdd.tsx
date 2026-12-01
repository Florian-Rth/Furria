import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { redInk } from '../../../internal/red-ink';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import { dividedTop, LATE_RISE_MS, roomRise } from '../room-paint';

interface KkRehearsalRoomsAddProps {
  label: string;
  onClick: () => void;
}

export const KkRehearsalRoomsAdd: FC<KkRehearsalRoomsAddProps> = ({ label, onClick }) => (
  <Stack
    component="button"
    type="button"
    direction="row"
    onClick={onClick}
    sx={(theme) => ({
      ...dividedTop,
      alignItems: 'center',
      gap: 1.25,
      minHeight: kkTokens.tapTarget,
      m: 0,
      px: 1.75,
      py: 1,
      appearance: 'none',
      cursor: 'pointer',
      textAlign: 'left',
      color: 'text.secondary',
      backgroundColor: 'transparent',
      borderLeftWidth: 0,
      borderRightWidth: 0,
      borderBottomWidth: 0,
      ...focusRing(theme),
      ...roomRise(LATE_RISE_MS),
      '@media (hover: hover)': { '&:hover': redInk(theme) },
    })}
  >
    <KkIcon name="add" size="small" />
    <Typography component="span" variant="subtitle2" sx={{ fontWeight: 800 }}>
      {label}
    </Typography>
  </Stack>
);
