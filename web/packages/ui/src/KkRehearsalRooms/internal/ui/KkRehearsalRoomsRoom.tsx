import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { RoomLink } from '../room-link';
import { inertReach, ROOM_ROW_ATTRIBUTE, roomReach, roomRise } from '../room-paint';
import { KkRehearsalRoomsChevron } from './KkRehearsalRoomsChevron';
import type { RoomInfo } from './KkRehearsalRoomsInfo';
import { KkRehearsalRoomsInfo } from './KkRehearsalRoomsInfo';
import { KkRehearsalRoomsMark } from './KkRehearsalRoomsMark';
import { KkRehearsalRoomsText } from './KkRehearsalRoomsText';
import { KkRehearsalRoomsWave } from './KkRehearsalRoomsWave';

const ROW_HEIGHT = 76;
const rowMark = { [ROOM_ROW_ATTRIBUTE]: true };

interface KkRehearsalRoomsRoomProps {
  eyebrow: string;
  badge?: string;
  name: string;
  fact: string;
  holdsSpot: boolean;
  link?: RoomLink;
  info?: RoomInfo;
}

export const KkRehearsalRoomsRoom: FC<KkRehearsalRoomsRoomProps> = ({
  eyebrow,
  badge,
  name,
  fact,
  holdsSpot,
  link,
  info,
}) => {
  const infoButton = info === undefined ? null : <KkRehearsalRoomsInfo info={info} />;
  const reachProps = link === undefined ? { component: 'span' } : link;
  const chevron = link === undefined ? null : <KkRehearsalRoomsChevron />;
  const reachPaint = link === undefined ? inertReach : roomReach;

  return (
    <Stack direction="row" {...rowMark} sx={{ minHeight: ROW_HEIGHT, minWidth: 0, ...roomRise(0) }}>
      <Stack direction="row" {...reachProps} sx={reachPaint}>
        <KkRehearsalRoomsWave />
        <KkRehearsalRoomsMark size="large" holdsSpot={holdsSpot} />
        <KkRehearsalRoomsText
          size="large"
          eyebrow={eyebrow}
          badge={badge}
          name={name}
          fact={fact}
          marked={holdsSpot}
        />
        {chevron}
      </Stack>
      {infoButton}
    </Stack>
  );
};
