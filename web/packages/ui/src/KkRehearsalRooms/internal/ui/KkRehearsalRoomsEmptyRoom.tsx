import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { ROOM_ROW_ATTRIBUTE, roomRise } from '../room-paint';
import type { RoomInfo } from './KkRehearsalRoomsInfo';
import { KkRehearsalRoomsInfo } from './KkRehearsalRoomsInfo';
import { KkRehearsalRoomsMark } from './KkRehearsalRoomsMark';
import { KkRehearsalRoomsText } from './KkRehearsalRoomsText';

const ROW_HEIGHT = 76;
const rowMark = { [ROOM_ROW_ATTRIBUTE]: true };

interface KkRehearsalRoomsEmptyRoomProps {
  eyebrow: string;
  badge?: string;
  name: string;
  info?: RoomInfo;
}

export const KkRehearsalRoomsEmptyRoom: FC<KkRehearsalRoomsEmptyRoomProps> = ({
  eyebrow,
  badge,
  name,
  info,
}) => {
  const infoButton = info === undefined ? null : <KkRehearsalRoomsInfo info={info} />;

  return (
    <Stack direction="row" {...rowMark} sx={{ minHeight: ROW_HEIGHT, minWidth: 0, ...roomRise(0) }}>
      <Stack
        direction="row"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          alignItems: 'center',
          gap: 1.5,
          py: 1.5,
          pl: 1.75,
          pr: 0.5,
        }}
      >
        <KkRehearsalRoomsMark size="large" vacant />
        <KkRehearsalRoomsText size="large" eyebrow={eyebrow} badge={badge} name={name} />
      </Stack>
      {infoButton}
    </Stack>
  );
};
