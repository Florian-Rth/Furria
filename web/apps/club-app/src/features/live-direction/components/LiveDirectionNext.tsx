import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskNextView } from '../live-desk-view';

interface LiveDirectionNextProps {
  next: DeskNextView;
}

export const LiveDirectionNext: FC<LiveDirectionNextProps> = ({ next }) => (
  <KkLiveDesk.Next
    eyebrow={next.eyebrow}
    title={next.title}
    meta={next.meta}
    quiet={next.quiet}
    call={next.call}
  />
);
