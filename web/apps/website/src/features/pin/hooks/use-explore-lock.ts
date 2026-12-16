import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinEngine } from '../engine/pin-engine';

const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', ' ', 'ArrowUp', 'ArrowDown']);
const TURN_STEP = Math.PI / 12;
const TURN_KEYS: ReadonlyMap<string, readonly [number, number]> = new Map([
  ['ArrowLeft', [-TURN_STEP, 0]],
  ['ArrowRight', [TURN_STEP, 0]],
  ['ArrowUp', [0, TURN_STEP]],
  ['ArrowDown', [0, -TURN_STEP]],
]);

const isPlainTarget = (target: EventTarget | null): boolean =>
  target === document.body || target === document.documentElement;

export const useExploreLock = (engine: PinEngine): RefCallback<HTMLDivElement> => {
  const [ref] = useState(
    (): RefCallback<HTMLDivElement> => (element) => {
      if (element === null) {
        return undefined;
      }
      const opener = document.activeElement;
      const block = (event: Event): void => {
        event.preventDefault();
      };
      const onKey = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
          event.preventDefault();
          engine.closeExplore();
          return;
        }
        const turn = TURN_KEYS.get(event.key);
        if (turn !== undefined && event.target === element) {
          event.preventDefault();
          engine.turnExplore(turn[0], turn[1]);
          return;
        }
        if (
          SCROLL_KEYS.has(event.key) &&
          (isPlainTarget(event.target) || event.target === element)
        ) {
          event.preventDefault();
        }
      };
      document.addEventListener('wheel', block, { passive: false });
      document.addEventListener('touchmove', block, { passive: false });
      document.addEventListener('keydown', onKey);
      element.focus({ preventScroll: true });
      return () => {
        document.removeEventListener('wheel', block);
        document.removeEventListener('touchmove', block);
        document.removeEventListener('keydown', onKey);
        if (opener instanceof HTMLElement && opener.isConnected) {
          opener.focus({ preventScroll: true });
        }
      };
    },
  );
  return ref;
};
