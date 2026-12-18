import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

const FOCUS_SELECTOR = '[data-kk-live-follow-focus="true"]';
const FOCUS_SHARE = 0.08;

export const useMapFocus = (focusKey: string): RefObject<HTMLDivElement | null> => {
  const room = useRef<HTMLDivElement | null>(null);
  const placed = useRef(false);

  useEffect(() => {
    const node = room.current;
    const focus = node?.querySelector<HTMLElement>(FOCUS_SELECTOR);

    if (node === null || node === undefined || focus === null || focus === undefined) {
      return;
    }

    const top = Math.max(0, focus.offsetTop - node.clientHeight * FOCUS_SHARE);
    node.scrollTo({ top, behavior: placed.current ? 'smooth' : 'instant' });
    placed.current = true;
  }, [focusKey]);

  return room;
};
