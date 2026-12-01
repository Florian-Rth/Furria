import { KkRehearsalRooms } from '@furria/ui/KkRehearsalRooms';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { danceLinkOf } from '../dance-link';
import { BETA_BADGE, toDanceInfoLabel, toRoomEyebrow, toRoomFact } from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

interface HubDanceRoomProps {
  dance: GroupDance;
  groupId: number;
  relevantSessionYear: number;
  onInfo: (dance: GroupDance) => void;
}

export const HubDanceRoom: FC<HubDanceRoomProps> = ({
  dance,
  groupId,
  relevantSessionYear,
  onInfo,
}) => {
  const link = { component: Link, ...danceLinkOf(dance.actId, groupId) };
  const info = {
    label: toDanceInfoLabel(dance.name),
    onClick: () => {
      onInfo(dance);
    },
  };

  const eyebrow = toRoomEyebrow(dance.sessionYear, relevantSessionYear);
  const fact = toRoomFact(dance);
  const holdsSpot = dance.viewerSpot !== null;

  return (
    <KkRehearsalRooms.Room
      eyebrow={eyebrow}
      badge={BETA_BADGE}
      name={dance.name}
      fact={fact}
      holdsSpot={holdsSpot}
      link={link}
      info={info}
    />
  );
};
