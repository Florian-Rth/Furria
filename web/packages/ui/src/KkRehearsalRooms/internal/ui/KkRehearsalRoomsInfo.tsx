import Box from '@mui/material/Box';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

const INFO_WIDTH = 48;

export interface RoomInfo {
  label: string;
  onClick: () => void;
}

interface KkRehearsalRoomsInfoProps {
  info: RoomInfo;
}

export const KkRehearsalRoomsInfo: FC<KkRehearsalRoomsInfoProps> = ({ info }) => (
  <Box
    component="button"
    type="button"
    aria-label={info.label}
    onClick={info.onClick}
    sx={(theme) => ({
      display: 'grid',
      placeItems: 'center',
      flexShrink: 0,
      width: INFO_WIDTH,
      m: 0,
      p: 0,
      appearance: 'none',
      cursor: 'pointer',
      color: 'text.secondary',
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderLeftWidth: kkTokens.line.hair,
      borderStyle: 'solid',
      borderColor: 'divider',
      ...focusRing(theme),
      '@media (hover: hover)': { '&:hover': { color: 'text.primary' } },
    })}
  >
    <KkIcon name="info" size="small" />
  </Box>
);
