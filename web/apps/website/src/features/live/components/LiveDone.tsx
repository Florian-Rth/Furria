import type { FC } from 'react';
import type { LiveActView } from '@/features/live/live-view';
import { LiveDoneFold } from './LiveDoneFold';
import { LiveNoneDone } from './LiveNoneDone';

interface LiveDoneProps {
  done: readonly LiveActView[];
}

export const LiveDone: FC<LiveDoneProps> = ({ done }) => {
  const first = done.at(0);
  const last = done.at(-1);

  if (first === undefined || last === undefined) {
    return <LiveNoneDone />;
  }

  return <LiveDoneFold done={done} first={first} last={last} />;
};
