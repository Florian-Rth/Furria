import type { FC } from 'react';
import type { LiveLineState } from '@/features/live-direction/schemas';
import { NEXT_FACT, ON_STAGE_FACT } from '../live-follow-copy';
import type { MemberLiveLine } from '../schemas';

const STATE_FACTS: Record<LiveLineState, string | null> = {
  done: null,
  onStage: ON_STAGE_FACT,
  next: NEXT_FACT,
  coming: null,
};

interface LiveFollowRowFactProps {
  line: MemberLiveLine;
}

export const LiveFollowRowFact: FC<LiveFollowRowFactProps> = ({ line }) => {
  const stateFact = STATE_FACTS[line.state];
  const statePart = stateFact === null ? null : <span>{stateFact}</span>;
  const groupPart = line.group === null ? null : <span>{line.group.name}</span>;

  return (
    <>
      {statePart}
      {groupPart}
    </>
  );
};
