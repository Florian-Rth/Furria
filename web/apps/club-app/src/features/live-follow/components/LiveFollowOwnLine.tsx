import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import type { OwnActView } from '../live-follow-view';

const CALLED_ANCHOR = <KkDensePanel.Icon name="stage" tone="info" />;
const QUIET_ANCHOR = <KkDensePanel.Icon name="stage" tone="muted" />;

interface LiveFollowOwnLineProps {
  act: OwnActView;
}

export const LiveFollowOwnLine: FC<LiveFollowOwnLineProps> = ({ act }) => {
  const anchor = act.called ? CALLED_ANCHOR : QUIET_ANCHOR;
  const state = act.called ? 'live' : 'plain';
  const label = `${act.title}: ${act.status}`;

  return (
    <KkDensePanel.Line
      anchor={anchor}
      title={act.title}
      meta={act.status}
      state={state}
      accessibleLabel={label}
    />
  );
};
