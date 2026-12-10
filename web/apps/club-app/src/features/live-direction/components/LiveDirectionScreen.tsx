import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { LIVE_DIRECTION_ORIGIN } from '@/features/session/app-sections';
import { useLiveDesk } from '../hooks/use-live-desk';
import { LiveDirectionBody } from './LiveDirectionBody';
import { LiveDirectionEndDialog } from './LiveDirectionEndDialog';
import { LiveDirectionHelp } from './LiveDirectionHelp';

const HELP = toScreenHelp(<LiveDirectionHelp />);

interface LiveDirectionScreenProps {
  eventId: number;
}

export const LiveDirectionScreen: FC<LiveDirectionScreenProps> = ({ eventId }) => {
  const control = useLiveDesk(eventId);

  return (
    <KkScreen
      kind="detail"
      title={control.title}
      origin={LIVE_DIRECTION_ORIGIN}
      action={control.action}
      actions={control.actions}
      help={HELP}
    >
      <LiveDirectionBody control={control} />
      <LiveDirectionEndDialog dialog={control.endDialog} />
    </KkScreen>
  );
};
