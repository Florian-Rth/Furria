import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { useWaitingLines } from '../hooks/use-waiting-lines';
import { WAITING_HEAD, WAITING_NONE } from '../live-direction-copy';
import type { LiveDirectionEvent } from '../schemas';

const HEAD_ID = 'live-direction-waiting';
const ANCHOR = <KkDensePanel.Icon name="send" tone="info" />;
const QUIET_ANCHOR = <KkDensePanel.Icon name="send" tone="muted" />;

interface LiveDirectionWaitingProps {
  event: LiveDirectionEvent;
}

export const LiveDirectionWaiting: FC<LiveDirectionWaitingProps> = ({ event }) => {
  const waiting = useWaitingLines(event);
  const lines = waiting.map((line) => (
    <KkDensePanel.Line
      key={line.key}
      anchor={ANCHOR}
      title={line.title}
      meta={line.meta}
      accessibleLabel={line.title}
    />
  ));
  const none = (
    <KkDensePanel.Line
      anchor={QUIET_ANCHOR}
      title={WAITING_NONE}
      state="dimmed"
      accessibleLabel={WAITING_NONE}
    />
  );
  const shown = lines.length === 0 ? none : lines;

  return (
    <KkDensePanel material="club" labelledBy={HEAD_ID}>
      <KkDensePanel.Head id={HEAD_ID} label={WAITING_HEAD} />
      <KkDensePanel.Lines>{shown}</KkDensePanel.Lines>
    </KkDensePanel>
  );
};
