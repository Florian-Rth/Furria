import { KkLiveFollow } from '@furria/ui/KkLiveFollow';
import type { FC } from 'react';
import type { FollowHeadView } from '../live-follow-view';

interface LiveFollowHeadProps {
  head: FollowHeadView;
}

export const LiveFollowHead: FC<LiveFollowHeadProps> = ({ head }) => (
  <KkLiveFollow.Head
    count={head.count}
    kicker={head.kicker}
    title={head.title}
    meta={head.meta}
    tone={head.tone}
    badge={head.badge}
    badgeMode={head.badgeMode}
    label={head.label}
  />
);
