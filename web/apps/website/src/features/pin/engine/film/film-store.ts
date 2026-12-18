import type { PinActionId, PinFilmCard, PinGateKind } from '../../film/film-types';
import type { PinSectionId } from '../../pin-sections';

export type PinFilmMode = 'ready' | 'playing' | 'stopped' | 'seeking' | 'paused' | 'ended';

export type PinFilmChrome = 'film' | 'stop' | 'breath' | 'hush' | 'hidden';

export type PinHelperId =
  | 'start'
  | 'idle'
  | 'paused'
  | 'offline'
  | 'gate-hint'
  | 'gate-short'
  | 'gate-short-key'
  | 'gate-again'
  | 'gate-released'
  | 'gate-auto-soon'
  | 'gate-auto'
  | 'gate-counter';

export type PinGateLadder = 0 | 1 | 2 | 3;

export type PinStopKind = 'read' | 'gate';

export interface PinFilmSnapshot {
  mode: PinFilmMode;
  chapter: number;
  shotId: string | null;
  section: PinSectionId | null;
  stopKind: PinStopKind | null;
  action: PinActionId | null;
  actionLive: boolean;
  helper: PinHelperId | null;
  chrome: PinFilmChrome;
  canBack: boolean;
  canPause: boolean;
  card: PinFilmCard | null;
  seen: number;
  atEnd: boolean;
  stopP: number | null;
  gate: PinGateKind | null;
  ladder: PinGateLadder;
  holding: boolean;
  demo: number;
  counting: boolean;
}

export interface PinFilmStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => PinFilmSnapshot;
  update: (draft: Readonly<PinFilmSnapshot>) => boolean;
}

export const INITIAL_FILM_SNAPSHOT: PinFilmSnapshot = {
  mode: 'ready',
  chapter: 0,
  shotId: null,
  section: null,
  stopKind: null,
  action: 'start',
  actionLive: true,
  helper: 'start',
  chrome: 'hidden',
  canBack: false,
  canPause: false,
  card: null,
  seen: 0,
  atEnd: false,
  stopP: null,
  gate: null,
  ladder: 0,
  holding: false,
  demo: 0,
  counting: false,
};

const KEYS: readonly (keyof PinFilmSnapshot)[] = [
  'mode',
  'chapter',
  'shotId',
  'section',
  'stopKind',
  'action',
  'actionLive',
  'helper',
  'chrome',
  'canBack',
  'canPause',
  'card',
  'seen',
  'atEnd',
  'stopP',
  'gate',
  'ladder',
  'holding',
  'demo',
  'counting',
];

const sameSnapshot = (a: PinFilmSnapshot, b: PinFilmSnapshot): boolean =>
  KEYS.every((key) => a[key] === b[key]);

export const createFilmStore = (): PinFilmStore => {
  const listeners = new Set<() => void>();
  let snapshot = INITIAL_FILM_SNAPSHOT;

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    update: (draft) => {
      if (sameSnapshot(snapshot, draft)) {
        return false;
      }
      snapshot = { ...draft };
      for (const listener of listeners) {
        listener();
      }
      return true;
    },
  };
};
