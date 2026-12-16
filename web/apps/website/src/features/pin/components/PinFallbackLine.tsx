import type { FC } from 'react';
import { clockTextOf } from '../pin-clock-text';
import type { PinCopyLine } from '../pin-content';
import { counterTextOf } from '../pin-counter-text';
import { PinExperience } from './PinExperience/PinExperience';

interface PinFallbackLineProps {
  line: PinCopyLine;
}

export const PinFallbackLine: FC<PinFallbackLineProps> = ({ line }) => {
  const counterFinal = line.kind === 'counter' ? counterTextOf(line, line.to) : '';
  const clockFinal =
    line.kind === 'clock' ? [clockTextOf(line.toSeconds), line.suffix ?? ''].join(' ').trim() : '';

  switch (line.kind) {
    case 'eyebrow':
      return <PinExperience.Eyebrow>{line.text}</PinExperience.Eyebrow>;
    case 'headline':
      return (
        <PinExperience.Headline variant={line.variant} level={line.level}>
          {line.text}
        </PinExperience.Headline>
      );
    case 'line':
      return <PinExperience.Line>{line.text}</PinExperience.Line>;
    case 'caption':
      return <PinExperience.Caption>{line.text}</PinExperience.Caption>;
    case 'staccato':
      return <PinExperience.Staccato>{line.text}</PinExperience.Staccato>;
    case 'figure':
      return (
        <>
          <PinExperience.Headline variant="poster">{line.figure}</PinExperience.Headline>
          <PinExperience.Caption>{line.caption}</PinExperience.Caption>
        </>
      );
    case 'monument':
      return <PinExperience.Headline variant="poster">{line.figure}</PinExperience.Headline>;
    case 'counter':
      if (line.monument === true) {
        return <PinExperience.Headline variant="poster">{String(line.to)}</PinExperience.Headline>;
      }
      return <PinExperience.Eyebrow>{counterFinal}</PinExperience.Eyebrow>;
    case 'compare':
      return <PinExperience.CompareRow columns={line.columns} />;
    case 'clock':
      return <PinExperience.Headline variant="display">{clockFinal}</PinExperience.Headline>;
  }
};
