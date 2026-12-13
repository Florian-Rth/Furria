import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import { KkScreen } from '@furria/ui/KkScreen';
import { useIsMobile } from '@furria/ui/use-is-mobile';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { LIVE_DIRECTION_ORIGIN } from '@/features/session/app-sections';
import { useLiveDesk } from '../hooks/use-live-desk';
import { MORE_CLOSE_LABEL, MORE_LABEL } from '../live-direction-copy';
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
  const { controls, more } = control;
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
      <KkLiveDesk.More
        label={MORE_LABEL}
        closeLabel={MORE_CLOSE_LABEL}
        open={more.open}
        items={more.items}
        onClose={more.close}
      />
      <LiveDirectionEndDialog dialog={control.endDialog} />
    </KkScreen>
  );
};
