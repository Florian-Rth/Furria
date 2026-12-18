import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { ORDER_HEAD, ORDER_LIST_LABEL, toActCount } from '@/features/live/live-copy';
import type { LiveRunView } from '@/features/live/live-view';
import { LiveActRow } from './LiveActRow';
import { LiveDone } from './LiveDone';
import { LiveFocusBand } from './LiveFocusBand';
import { LiveListPanel } from './LiveListPanel';
import { LiveNextRow } from './LiveNextRow';
import { LiveSectionHead } from './LiveSectionHead';

interface LiveRunProps {
  run: LiveRunView;
  count: number;
}

export const LiveRun: FC<LiveRunProps> = ({ run, count }) => {
  const total = toActCount(count);
  const next = run.next === null ? null : <LiveNextRow next={run.next} />;
  const rest = run.rest.map((act) => <LiveActRow key={act.key} act={act} />);

  return (
    <Stack component="section" sx={{ gap: 1, minWidth: 0 }}>
      <LiveSectionHead title={ORDER_HEAD} count={total} />
      <LiveListPanel label={ORDER_LIST_LABEL}>
        <LiveDone done={run.done} />
        <LiveFocusBand focus={run.focus} />
        {next}
        {rest}
      </LiveListPanel>
    </Stack>
  );
};
