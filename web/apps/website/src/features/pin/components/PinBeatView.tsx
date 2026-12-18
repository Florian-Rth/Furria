import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { fadeOf } from '../pin-beat-style';
import type { PinBeat } from '../pin-content';
import { PinCopyLineView } from './PinCopyLineView';

interface PinBeatViewProps {
  beat: PinBeat;
}

export const PinBeatView: FC<PinBeatViewProps> = ({ beat }) => {
  const lines = beat.lines.map((line) => ({
    line,
    fade: fadeOf(line.window, beat.fade),
    key: `${line.kind}-${line.window.join('-')}-${'text' in line ? line.text : ''}`,
  }));

  return (
    <Stack
      data-pin-beat=""
      sx={{ gap: 1.5, alignItems: 'var(--copy-items, flex-start)', minWidth: 0 }}
    >
      {lines.map((entry) => (
        <PinCopyLineView key={entry.key} line={entry.line} fade={entry.fade} />
      ))}
    </Stack>
  );
};
