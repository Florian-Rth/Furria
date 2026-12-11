import { KkLiveFollow } from '@furria/ui/KkLiveFollow';
import type { FC } from 'react';
import type { FollowDockView } from '../live-follow-view';

interface LiveFollowDockProps {
  dock: FollowDockView;
}

export const LiveFollowDock: FC<LiveFollowDockProps> = ({ dock }) => {
  const items = dock.items.map((item) => (
    <KkLiveFollow.DockItem
      key={item.key}
      title={item.title}
      status={item.status}
      done={item.done}
    />
  ));
  const list = items.length === 0 ? null : <KkLiveFollow.DockItems>{items}</KkLiveFollow.DockItems>;

  return (
    <KkLiveFollow.Dock
      tone={dock.tone}
      eyebrow={dock.eyebrow}
      title={dock.title}
      display={dock.display}
      line={dock.line}
      label={dock.eyebrow}
    >
      {list}
    </KkLiveFollow.Dock>
  );
};
