import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { useLiveAdd } from '../hooks/use-live-add';
import { ADD_TITLE } from '../live-direction-copy';
import { LiveDirectionAddBody } from './LiveDirectionAddBody';
import { LiveDirectionAddHelp } from './LiveDirectionAddHelp';

const HELP = toScreenHelp(<LiveDirectionAddHelp />);

interface LiveDirectionAddScreenProps {
  eventId: number;
}

export const LiveDirectionAddScreen: FC<LiveDirectionAddScreenProps> = ({ eventId }) => {
  const control = useLiveAdd(eventId);

  return (
    <KkScreen kind="detail" title={ADD_TITLE} origin={control.origin} help={HELP}>
      <LiveDirectionAddBody control={control} />
    </KkScreen>
  );
};
