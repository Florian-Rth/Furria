import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskNowView } from '../live-desk-view';

interface LiveDirectionNowProps {
  now: DeskNowView;
}

export const LiveDirectionNow: FC<LiveDirectionNowProps> = ({ now }) => (
  <KkLiveDesk.Now
    mode={now.mode}
    eyebrow={now.eyebrow}
    position={now.position}
    title={now.title}
    meta={now.meta}
    quiet={now.quiet}
    segments={now.segments}
    doneLabel={now.doneLabel}
    restLabel={now.restLabel}
  />
);
