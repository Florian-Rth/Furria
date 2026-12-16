import { fadeOf } from './pin-beat-style';
import type { PinCopyLine } from './pin-content';
import { PIN_COPY } from './pin-content';
import type { PinCopyLayout, PinSectionId } from './pin-sections';

export type PinScrimLayout = PinCopyLayout | 'none';

const SCRIM_SOFTNESS = 3;

interface ScrimWindow {
  from: number;
  to: number;
  fade: number;
}

const shadesText = (line: PinCopyLine): boolean =>
  line.kind !== 'monument' &&
  !(line.kind === 'counter' && line.monument === true) &&
  !('cue' in line);

const windowsOf = (id: PinSectionId): readonly ScrimWindow[] =>
  PIN_COPY[id].flatMap((beat) =>
    (beat.unshaded === true ? [] : beat.lines.filter(shadesText)).map((line) => ({
      from: line.window[0],
      to: line.window[1],
      fade: fadeOf(line.window, beat.fade) * SCRIM_SOFTNESS,
    })),
  );

const SCRIM_WINDOWS = new Map<PinSectionId, readonly ScrimWindow[]>();

const cachedWindowsOf = (id: PinSectionId): readonly ScrimWindow[] => {
  const cached = SCRIM_WINDOWS.get(id);
  if (cached !== undefined) {
    return cached;
  }
  const windows = windowsOf(id);
  SCRIM_WINDOWS.set(id, windows);
  return windows;
};

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const scrimOpacityOf = (id: PinSectionId, progress: number): number => {
  let strongest = 0;
  for (const window of cachedWindowsOf(id)) {
    const entry = window.from <= 0 ? 1 : clamp01((progress - window.from) / window.fade + 1);
    const exit = window.to >= 1 ? 1 : clamp01((window.to - progress) / window.fade + 1);
    strongest = Math.max(strongest, Math.min(entry, exit));
  }
  return strongest;
};

export const scrimLayoutOf = (id: PinSectionId, layout: PinCopyLayout): PinScrimLayout =>
  id === 'opening' || layout === 'flow' ? 'none' : layout;
