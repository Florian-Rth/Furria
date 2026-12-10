import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { OWN_HEAD } from '../live-follow-copy';
import type { OwnActView } from '../live-follow-view';
import { LiveFollowOwnLine } from './LiveFollowOwnLine';

const HEAD_ID = 'live-follow-own';

interface LiveFollowOwnProps {
  acts: readonly OwnActView[];
}

export const LiveFollowOwn: FC<LiveFollowOwnProps> = ({ acts }) => {
  const lines = acts.map((act) => <LiveFollowOwnLine key={act.key} act={act} />);

  return (
    <KkDensePanel material="club" labelledBy={HEAD_ID}>
      <KkDensePanel.Head id={HEAD_ID} label={OWN_HEAD} />
      <KkDensePanel.Lines>{lines}</KkDensePanel.Lines>
    </KkDensePanel>
  );
};
