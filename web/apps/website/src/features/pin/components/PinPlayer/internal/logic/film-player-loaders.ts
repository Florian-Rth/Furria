import { PIN_CHAPTERS } from '../../../../pin-chapters';

const cachedLoader = <T>(load: () => Promise<T>): (() => Promise<T>) => {
  let pending: Promise<T> | null = null;
  return () => {
    pending ??= load().catch((error: Error) => {
      pending = null;
      throw error;
    });
    return pending;
  };
};

export const loadPauseSheet = cachedLoader(() => import('../ui/PinPauseSheet'));

export const loadChapterSheet = cachedLoader(() => import('../ui/PinChapterSheet'));

export const loadEndCard = cachedLoader(() => import('../ui/PinEndCard'));

export const loadPillGate = cachedLoader(() => import('../ui/PinPillGate'));

export const loadGateWash = cachedLoader(() => import('../ui/PinGateWash'));

const preloadChapterStills = (): Promise<void> =>
  import('../../../../pin-fallback-stills').then(({ PIN_FALLBACK_STILLS }) => {
    for (const chapter of PIN_CHAPTERS) {
      const still = PIN_FALLBACK_STILLS[chapter.stillSection];
      if (still !== undefined) {
        const image = new Image();
        image.decoding = 'async';
        image.src = still.src;
      }
    }
  });

export const prefetchFilmPlayer = (): void => {
  void loadPauseSheet().catch(() => {});
  void loadChapterSheet().catch(() => {});
  void preloadChapterStills().catch(() => {});
  void loadEndCard().catch(() => {});
  void loadPillGate().catch(() => {});
  void loadGateWash().catch(() => {});
};
