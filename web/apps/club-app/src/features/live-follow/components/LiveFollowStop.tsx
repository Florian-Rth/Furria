import { KkLiveFollow } from '@furria/ui/KkLiveFollow';
import type { FC } from 'react';
import type { FollowStopView } from '../live-follow-view';

interface LiveFollowStopProps {
  stop: FollowStopView;
}

export const LiveFollowStop: FC<LiveFollowStopProps> = ({ stop }) => (
  <KkLiveFollow.Stop
    kind={stop.kind}
    number={stop.number}
    title={stop.title}
    meta={stop.meta}
    eyebrow={stop.eyebrow}
    own={stop.own}
    target={stop.target}
    chip={stop.chip}
    inFlow={stop.inFlow}
    railAbove={stop.railAbove}
    railBelow={stop.railBelow}
    focused={stop.focused}
  />
);
