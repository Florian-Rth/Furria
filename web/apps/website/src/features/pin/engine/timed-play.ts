export interface TimedPlay {
  at: number;
  duration: number;
  rewindDuration: number;
  run: (t: number) => void;
}

export interface PlayState {
  readonly live: boolean;
  advance: (progress: number, dt: number) => void;
  reset: () => void;
}

export const createPlayState = (play: TimedPlay): PlayState => {
  let elapsed = Number.NaN;
  let previous = Number.NaN;
  let live = false;

  return {
    get live() {
      return live;
    },
    advance: (progress, dt) => {
      if (Number.isNaN(elapsed)) {
        elapsed = progress >= play.at ? play.duration : 0;
        previous = progress;
        play.run(elapsed / play.duration);
        return;
      }
      if (previous < play.at && progress >= play.at) {
        elapsed = 0;
        live = true;
      }
      previous = progress;
      const before = elapsed;
      if (progress >= play.at) {
        elapsed = Math.min(play.duration, elapsed + dt);
      } else if (elapsed > 0) {
        elapsed = Math.max(0, elapsed - (dt * play.duration) / play.rewindDuration);
      }
      live = elapsed > 0 && elapsed < play.duration;
      if (before !== elapsed || live) {
        play.run(elapsed / play.duration);
      }
    },
    reset: () => {
      elapsed = Number.NaN;
      previous = Number.NaN;
      live = false;
    },
  };
};
