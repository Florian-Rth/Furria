import { KkScreen } from '@furria/ui/KkScreen';
import { useIsMobile } from '@furria/ui/use-is-mobile';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { LIVE_DIRECTION_ORIGIN } from '@/features/session/app-sections';
import { useLiveDesk } from '../hooks/use-live-desk';
import { LiveDirectionBody } from './LiveDirectionBody';
import { LiveDirectionControls } from './LiveDirectionControls';
import { LiveDirectionEndDialog } from './LiveDirectionEndDialog';
import { LiveDirectionHelp } from './LiveDirectionHelp';

const HELP = toScreenHelp(<LiveDirectionHelp />);

interface LiveDirectionScreenProps {
  eventId: number;
}

export const LiveDirectionScreen: FC<LiveDirectionScreenProps> = ({ eventId }) => {
  const control = useLiveDesk(eventId);
  const compact = useIsMobile();
  const { controls } = control;
  const foot =
    compact && controls !== undefined ? (
      <LiveDirectionControls controls={controls} placement="foot" />
    ) : undefined;

  return (
    <KkScreen
      kind="working"
      title={control.title}
      origin={LIVE_DIRECTION_ORIGIN}
      actions={control.actions}
      foot={foot}
      help={HELP}
    >
      <LiveDirectionBody control={control} compact={compact} />
      <LiveDirectionEndDialog dialog={control.endDialog} />
    </KkScreen>
  );
};
