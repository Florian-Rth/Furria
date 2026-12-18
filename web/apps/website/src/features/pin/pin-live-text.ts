import type { PinCopyLine } from './pin-content';
import { PIN_COPY } from './pin-content';
import type { PinSectionId } from './pin-sections';

const spokenOf = (line: PinCopyLine): string | null => {
  switch (line.kind) {
    case 'headline':
    case 'line':
      return line.text;
    case 'monument':
      return line.figure;
    default:
      return null;
  }
};

export const stopTextOf = (section: PinSectionId, progress: number): string =>
  PIN_COPY[section]
    .flatMap((beat) => beat.lines)
    .filter((line) => line.window[0] <= progress && progress < line.window[1])
    .map(spokenOf)
    .filter((text) => text !== null)
    .join(' ');
