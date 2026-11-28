import { KkRehearsalRooms } from '@furria/ui/KkRehearsalRooms';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { danceLinkOf } from '../dance-link';
import { toPastEyebrow, toPastFact } from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

interface HubPastDanceRoomProps {
  dance: GroupDance;
  groupId: number;
}

export const HubPastDanceRoom: FC<HubPastDanceRoomProps> = ({ dance, groupId }) => {
  const link = { component: Link, ...danceLinkOf(dance.actId, groupId) };

  const eyebrow = toPastEyebrow(dance);
  const fact = toPastFact(dance);

  return <KkRehearsalRooms.PastRoom eyebrow={eyebrow} name={dance.name} fact={fact} link={link} />;
};
