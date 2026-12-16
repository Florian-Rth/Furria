import type { PinSectionId } from '../pin-sections';

export type PinEnginePhase = 'loading' | 'revealing' | 'ready' | 'failed';

export interface PinEngineSnapshot {
  phase: PinEnginePhase;
  exploring: boolean;
  resumeAt: PinSectionId | null;
}

export interface PinEngineStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => PinEngineSnapshot;
  update: (change: Partial<PinEngineSnapshot>) => void;
}

const INITIAL_SNAPSHOT: PinEngineSnapshot = { phase: 'loading', exploring: false, resumeAt: null };

export const createEngineStore = (): PinEngineStore => {
  const listeners = new Set<() => void>();
  let snapshot = INITIAL_SNAPSHOT;

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    update: (change) => {
      const next = { ...snapshot, ...change };
      if (
        next.phase === snapshot.phase &&
        next.exploring === snapshot.exploring &&
        next.resumeAt === snapshot.resumeAt
      ) {
        return;
      }
      snapshot = next;
      for (const listener of listeners) {
        listener();
      }
    },
  };
};
