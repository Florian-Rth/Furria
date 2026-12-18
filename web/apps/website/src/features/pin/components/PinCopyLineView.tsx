import type { FC } from 'react';
import { beatRevealSx } from '../pin-beat-style';
import type { PinCopyLine } from '../pin-content';
import { counterTextOf } from '../pin-counter-text';
import { PinExperience } from './PinExperience/PinExperience';

interface PinCopyLineViewProps {
  line: PinCopyLine;
  fade: number;
}

export const PinCopyLineView: FC<PinCopyLineViewProps> = ({ line, fade }) => {
  const cue = 'cue' in line ? line.cue : undefined;
  const reveal = beatRevealSx(line.window, fade, cue);
  const counterInitial = line.kind === 'counter' ? counterTextOf(line, line.from) : '';

  switch (line.kind) {
    case 'eyebrow':
      return <PinExperience.Eyebrow sx={reveal}>{line.text}</PinExperience.Eyebrow>;
    case 'headline':
      return (
        <PinExperience.Headline
          variant={line.variant}
          level={line.level}
          shimmer={line.shimmer}
          sx={reveal}
        >
          {line.text}
        </PinExperience.Headline>
      );
    case 'line':
      return <PinExperience.Line sx={reveal}>{line.text}</PinExperience.Line>;
    case 'caption':
      return <PinExperience.Caption sx={reveal}>{line.text}</PinExperience.Caption>;
    case 'monument':
      return <PinExperience.SrFigure>{line.figure}</PinExperience.SrFigure>;
    case 'counter':
      if (line.monument === true) {
        return <PinExperience.SrCounter counterKey={line.id} initial={counterInitial} />;
      }
      return <PinExperience.Counter counterKey={line.id} initial={counterInitial} sx={reveal} />;
  }
};
