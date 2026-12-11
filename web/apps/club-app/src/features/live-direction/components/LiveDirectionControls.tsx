import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { KkLiveDeskPlacement } from '@furria/ui/live-desk-types';
import type { FC } from 'react';
import type { LiveDeskControls } from '../hooks/use-live-desk';

interface LiveDirectionControlsProps {
  controls: LiveDeskControls;
  placement: KkLiveDeskPlacement;
}

export const LiveDirectionControls: FC<LiveDirectionControlsProps> = ({ controls, placement }) => (
  <KkLiveDesk.Controls
    placement={placement}
    context={controls.context}
    go={controls.go}
    secondary={controls.secondary}
  />
);
