import { KkLiveFollow } from '@furria/ui/KkLiveFollow';
import type { FC } from 'react';
import { END_LABEL, FOLLOW_LABEL, MAP_LABEL } from '../live-follow-copy';
import { followViewOf } from '../live-follow-view';
import type { MemberLiveEvening } from '../schemas';
import { LiveFollowDock } from './LiveFollowDock';
import { LiveFollowHead } from './LiveFollowHead';
import { LiveFollowStop } from './LiveFollowStop';

interface LiveFollowViewProps {
  evening: MemberLiveEvening;
}

export const LiveFollowView: FC<LiveFollowViewProps> = ({ evening }) => {
  const view = followViewOf(evening);
  const stops = view.stops.map((stop) => <LiveFollowStop key={stop.key} stop={stop} />);

  return (
    <KkLiveFollow label={FOLLOW_LABEL}>
      <LiveFollowHead head={view.head} />
      <KkLiveFollow.Map label={MAP_LABEL} focusKey={view.focusKey}>
        {stops}
        <KkLiveFollow.End label={END_LABEL} />
      </KkLiveFollow.Map>
      <LiveFollowDock dock={view.dock} />
    </KkLiveFollow>
  );
};
