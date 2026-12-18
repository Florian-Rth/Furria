import { KkLiveBar } from '@furria/ui/KkLiveBar';
import type { FC } from 'react';
import type { LiveBarView } from '../live-bar-view';

interface LiveBarProps {
  view: LiveBarView;
  onOpen: () => void;
}

export const LiveBar: FC<LiveBarProps> = ({ view, onOpen }) => (
  <KkLiveBar
    tone={view.tone}
    badge={view.badge}
    badgeMode={view.badgeMode}
    title={view.title}
    line={view.line}
    label={view.label}
    onOpen={onOpen}
  />
);
