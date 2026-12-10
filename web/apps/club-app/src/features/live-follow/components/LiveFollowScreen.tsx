import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { CALENDAR_ORIGIN } from '@/features/session/app-sections';
import { useLiveFollow } from '../hooks/use-live-follow';
import { LiveFollowBody } from './LiveFollowBody';
import { LiveFollowHelp } from './LiveFollowHelp';

const HELP = toScreenHelp(<LiveFollowHelp />);

interface LiveFollowScreenProps {
  calendarEntryId: number;
}

export const LiveFollowScreen: FC<LiveFollowScreenProps> = ({ calendarEntryId }) => {
  const follow = useLiveFollow(calendarEntryId);

  return (
    <KkScreen kind="detail" title={follow.title} origin={CALENDAR_ORIGIN} help={HELP}>
      <LiveFollowBody follow={follow} />
    </KkScreen>
  );
};
