export interface FrameTick {
  dt: number;
  time: number;
}

export interface FrameLoop {
  start: () => void;
  stop: () => void;
  hold: () => void;
  wake: () => void;
}

const MAX_DT = 0.1;

export const createFrameLoop = (
  tick: (frame: FrameTick) => void,
  onError: () => void,
): FrameLoop => {
  let handle = 0;
  let last = 0;
  let running = false;
  let held = false;

  const step = (now: number): void => {
    const dt = last === 0 ? 1 / 60 : Math.min(MAX_DT, (now - last) / 1000);
    last = now;
    handle = requestAnimationFrame(step);
    try {
      tick({ dt, time: now / 1000 });
    } catch {
      cancelAnimationFrame(handle);
      handle = 0;
      running = false;
      onError();
    }
  };

  const resume = (): void => {
    if (!running || held || handle !== 0) {
      return;
    }
    last = 0;
    handle = requestAnimationFrame(step);
  };

  const pause = (): void => {
    cancelAnimationFrame(handle);
    handle = 0;
  };

  const onVisibility = (): void => {
    if (document.hidden) {
      pause();
    } else {
      resume();
    }
  };

  return {
    start: () => {
      running = true;
      document.addEventListener('visibilitychange', onVisibility);
      if (!document.hidden) {
        resume();
      }
    },
    stop: () => {
      running = false;
      document.removeEventListener('visibilitychange', onVisibility);
      pause();
    },
    hold: () => {
      held = true;
      pause();
    },
    wake: () => {
      if (!held) {
        return;
      }
      held = false;
      if (!document.hidden) {
        resume();
      }
    },
  };
};
