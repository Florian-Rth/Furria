import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';
import { dividedTop, ROOM_ROW_ATTRIBUTE } from '../room-paint';

const BETWEEN_ROWS = `& > [${ROOM_ROW_ATTRIBUTE}] + [${ROOM_ROW_ATTRIBUTE}]`;

interface KkRehearsalRoomsRootProps extends PropsWithChildren {
  label: string;
  landing?: string;
  sx?: KkSx;
}

export const KkRehearsalRoomsRoot: FC<KkRehearsalRoomsRootProps> = ({
  label,
  landing,
  sx,
  children,
}) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-rooms
    data-kk-landing={landing}
    sx={[
      {
        minWidth: 0,
        backgroundColor: 'background.paper',
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: 'divider',
        borderRadius: `${kkTokens.radius.base}px`,
        [BETWEEN_ROWS]: dividedTop,
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Stack>
);
