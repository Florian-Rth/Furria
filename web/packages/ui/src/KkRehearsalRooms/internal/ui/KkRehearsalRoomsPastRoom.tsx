import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { RoomLink } from '../room-link';
import { LATE_RISE_MS, ROOM_ROW_ATTRIBUTE, roomReach, roomRise } from '../room-paint';
import { KkRehearsalRoomsChevron } from './KkRehearsalRoomsChevron';
import { KkRehearsalRoomsMark } from './KkRehearsalRoomsMark';
import { KkRehearsalRoomsText } from './KkRehearsalRoomsText';

const ROW_HEIGHT = 60;
const rowMark = { [ROOM_ROW_ATTRIBUTE]: true };

interface KkRehearsalRoomsPastRoomProps {
  eyebrow: string;
  name: string;
  fact?: string;
  link: RoomLink;
}

export const KkRehearsalRoomsPastRoom: FC<KkRehearsalRoomsPastRoomProps> = ({
  eyebrow,
  name,
  fact,
  link,
}) => (
  <Stack
    direction="row"
    {...rowMark}
    sx={{ minHeight: ROW_HEIGHT, minWidth: 0, ...roomRise(LATE_RISE_MS) }}
  >
    <Stack
      direction="row"
      component={link.component}
      to={link.to}
      params={link.params}
      search={link.search}
      sx={(theme) => ({ ...roomReach(theme), py: 1, pr: 1.5 })}
    >
      <KkRehearsalRoomsMark size="small" />
      <KkRehearsalRoomsText size="small" eyebrow={eyebrow} name={name} fact={fact} />
      <KkRehearsalRoomsChevron />
    </Stack>
  </Stack>
);
