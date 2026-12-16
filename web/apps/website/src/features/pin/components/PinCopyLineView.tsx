import type { FC } from 'react';
import { beatRevealSx } from '../pin-beat-style';
import { clockTextOf } from '../pin-clock-text';
import type { PinCopyLine } from '../pin-content';
import { counterTextOf } from '../pin-counter-text';
import { PinExperience } from './PinExperience/PinExperience';

const FULL_CLOCK_PLACEMENT = { alignSelf: { xs: 'center', md: 'flex-start' } } as const;

interface PinCopyLineViewProps {
  line: PinCopyLine;
  fade: number;
}

export const PinCopyLineView: FC<PinCopyLineViewProps> = ({ line, fade }) => {
  const cue = 'cue' in line ? line.cue : undefined;
  const reveal = beatRevealSx(line.window, fade, cue);
  const counterInitial = line.kind === 'counter' ? counterTextOf(line, line.from) : '';
  const clockInitial = line.kind === 'clock' ? clockTextOf(line.fromSeconds) : '';
  const clockPlacement = line.kind === 'clock' && line.size === 'full' ? FULL_CLOCK_PLACEMENT : {};
  const clockSx = [reveal, clockPlacement];

  switch (line.kind) {
    case 'eyebrow':
      return <PinExperience.Eyebrow sx={reveal}>{line.text}</PinExperience.Eyebrow>;
    case 'headline':
      return (
        <PinExperience.Headline variant={line.variant} level={line.level} sx={reveal}>
          {line.text}
        </PinExperience.Headline>
      );
    case 'line':
      return <PinExperience.Line sx={reveal}>{line.text}</PinExperience.Line>;
    case 'caption':
      return <PinExperience.Caption sx={reveal}>{line.text}</PinExperience.Caption>;
    case 'staccato':
      return <PinExperience.Staccato sx={reveal}>{line.text}</PinExperience.Staccato>;
    case 'figure':
      return (
        <>
          <PinExperience.Headline variant="poster" sx={reveal}>
            {line.figure}
          </PinExperience.Headline>
          <PinExperience.Caption sx={reveal}>{line.caption}</PinExperience.Caption>
        </>
      );
    case 'monument':
      return <PinExperience.SrFigure>{line.figure}</PinExperience.SrFigure>;
    case 'counter':
      if (line.monument === true) {
        return <PinExperience.SrCounter counterKey={line.id} initial={counterInitial} />;
      }
      return <PinExperience.Counter counterKey={line.id} initial={counterInitial} sx={reveal} />;
    case 'compare':
      return <PinExperience.CompareRow columns={line.columns} sx={reveal} />;
    case 'clock':
      return (
        <PinExperience.Clock
          clockKey={line.id}
          initial={clockInitial}
          fromSeconds={line.fromSeconds}
          toSeconds={line.toSeconds}
          scrub={line.scrub}
          size={line.size}
          suffix={line.suffix}
          sx={clockSx}
        />
      );
  }
};
