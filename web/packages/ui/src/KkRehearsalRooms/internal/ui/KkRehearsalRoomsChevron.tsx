import Box from '@mui/material/Box';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { ROOM_CHEVRON_ATTRIBUTE } from '../room-paint';

const chevronMark = { [ROOM_CHEVRON_ATTRIBUTE]: true };

export const KkRehearsalRoomsChevron: FC = () => (
  <Box
    component="span"
    {...chevronMark}
    sx={{ display: 'inline-flex', flexShrink: 0, color: 'text.disabled' }}
  >
    <KkIcon name="chevron" size="small" />
  </Box>
);
