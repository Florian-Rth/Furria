import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';

const RETURN_AFTER_IDLE_MS = 20_000;
const EDGE_TOLERANCE_PX = 2;

export interface MonitorEdges {
  above: boolean;
  below: boolean;
}

export interface MonitorScroll {
  listRef: RefObject<HTMLDivElement | null>;
  focusRef: RefObject<HTMLDivElement | null>;
  edges: MonitorEdges;
  onScroll: () => void;
  onLook: () => void;
}

const NO_EDGES: MonitorEdges = { above: false, below: false };

const edgesOf = (list: HTMLDivElement): MonitorEdges => ({
  above: list.scrollTop > EDGE_TOLERANCE_PX,
  below: list.scrollTop + list.clientHeight < list.scrollHeight - EDGE_TOLERANCE_PX,
});

const centerOn = (
  list: HTMLDivElement | null,
  focus: HTMLDivElement | null,
  behavior: ScrollBehavior,
): void => {
  if (list === null || focus === null) {
    return;
  }
  const top = focus.offsetTop - (list.clientHeight - focus.offsetHeight) / 2;
  list.scrollTo({ top: Math.max(0, top), behavior });
};

export const useMonitorScroll = (focusKey: string): MonitorScroll => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const returnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const centeredOnce = useRef(false);
  const [edges, setEdges] = useState<MonitorEdges>(NO_EDGES);

  useEffect(() => {
    centerOn(listRef.current, focusRef.current, centeredOnce.current ? 'smooth' : 'auto');
    centeredOnce.current = focusKey !== '';
    if (listRef.current !== null) {
      setEdges(edgesOf(listRef.current));
    }
  }, [focusKey]);

  useEffect(
    () => (): void => {
      if (returnTimer.current !== null) {
        clearTimeout(returnTimer.current);
      }
    },
    [],
  );

  const onScroll = (): void => {
    if (listRef.current !== null) {
      setEdges(edgesOf(listRef.current));
    }
  };

  const onLook = (): void => {
    if (returnTimer.current !== null) {
      clearTimeout(returnTimer.current);
    }
    returnTimer.current = setTimeout(() => {
      centerOn(listRef.current, focusRef.current, 'smooth');
    }, RETURN_AFTER_IDLE_MS);
  };

  return { listRef, focusRef, edges, onScroll, onLook };
};
