const NUDGE_MM = 1;
const LARGE_NUDGE_MM = 10;

export interface FreeKeyPress {
  key: string;
  modKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  inField: boolean;
  onCanvas: boolean;
}

export type FreeKeyCommand =
  | { kind: 'undo' }
  | { kind: 'redo' }
  | { kind: 'delete' }
  | { kind: 'nudge'; xMm: number; yMm: number };

const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export const freeKeyCommandOf = (press: FreeKeyPress): FreeKeyCommand | null => {
  if (press.inField || press.altKey) {
    return null;
  }
  if (press.modKey) {
    if (press.key.toLowerCase() !== 'z') {
      return null;
    }
    return press.shiftKey ? { kind: 'redo' } : { kind: 'undo' };
  }
  if (!press.onCanvas) {
    return null;
  }
  if (press.key === 'Delete' || press.key === 'Backspace') {
    return { kind: 'delete' };
  }
  const arrow = ARROWS[press.key];
  if (arrow === undefined) {
    return null;
  }
  const step = press.shiftKey ? LARGE_NUDGE_MM : NUDGE_MM;

  return { kind: 'nudge', xMm: arrow[0] * step, yMm: arrow[1] * step };
};
