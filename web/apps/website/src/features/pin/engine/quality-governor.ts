const TIERS: readonly number[] = [2, 1.5, 1.25];
const WINDOW = 40;
const HITCH_SHARE = 4;
const ALWAYS_SLOW = 1 / 28;
const SLOW_FLOOR = 1 / 50;
const FASTEST_REFERENCE = 1 / 125;
const REFERENCE_QUANTILE = 0.1;
const SLOW_SHARE = 1.25;
const REFRESH_FRAMES = 120;
const QUIET_SECONDS = 1;

export interface QualityGovernor {
  sample: (dt: number) => number | null;
  reset: () => void;
}

export const createQualityGovernor = (initialRatio: number): QualityGovernor => {
  let ratio = initialRatio;
  let frames = 0;
  let total = 0;
  let quiet = QUIET_SECONDS;
  const recent: number[] = [];
  const sorted: number[] = [];

  const referenceInterval = (): number => {
    sorted.length = 0;
    for (const dt of recent) {
      sorted.push(dt);
    }
    sorted.sort((a, b) => a - b);
    const typical =
      sorted[Math.floor((sorted.length - 1) * REFERENCE_QUANTILE)] ?? FASTEST_REFERENCE;
    return Math.max(FASTEST_REFERENCE, typical);
  };

  return {
    reset: () => {
      frames = 0;
      total = 0;
      quiet = QUIET_SECONDS;
    },
    sample: (dt) => {
      if (quiet > 0) {
        quiet -= dt;
        return null;
      }
      if (recent.length > 0 && dt > referenceInterval() * HITCH_SHARE) {
        return null;
      }
      recent.push(dt);
      if (recent.length > REFRESH_FRAMES) {
        recent.shift();
      }
      frames += 1;
      total += dt;
      if (frames < WINDOW) {
        return null;
      }
      const mean = total / frames;
      frames = 0;
      total = 0;
      const reference = referenceInterval();
      if (mean <= Math.max(SLOW_FLOOR, reference * SLOW_SHARE) && mean <= ALWAYS_SLOW) {
        return null;
      }
      const next = TIERS.find((tier) => tier < ratio);
      if (next === undefined) {
        return null;
      }
      ratio = next;
      return ratio;
    },
  };
};
