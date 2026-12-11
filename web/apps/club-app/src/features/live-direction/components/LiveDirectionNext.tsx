import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskNextView } from '../live-desk-view';

interface LiveDirectionNextProps {
  next: DeskNextView;
}

export const LiveDirectionNext: FC<LiveDirectionNextProps> = ({ next }) => (
  <KkLiveDesk.Next
    eyebrow={next.eyebrow}
    position={next.position}
    title={next.title}
    meta={next.meta}
    quiet={next.quiet}
    callTone={next.call.tone}
    callText={next.call.text}
    effectsLabel={next.effectsLabel}
    effects={next.effects}
  />
);
