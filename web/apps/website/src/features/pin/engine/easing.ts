export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

export const progressIn = (value: number, start: number, end: number): number =>
  clamp01((value - start) / (end - start));

export const smoothstep = (start: number, end: number, value: number): number => {
  const t = progressIn(value, start, end);
  return t * t * (3 - 2 * t);
};

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

export const easeOutExpo = (t: number): number => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

export const easeOutBack = (t: number, overshoot = 1.70158): number => {
  const c3 = overshoot + 1;
  return 1 + c3 * (t - 1) ** 3 + overshoot * (t - 1) ** 2;
};

export const DEG = Math.PI / 180;

export const easeInOutSine = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2;

export const easeInSine = (t: number): number => 1 - Math.cos((t * Math.PI) / 2);

export const easeOutSine = (t: number): number => Math.sin((t * Math.PI) / 2);

export const easeInQuad = (t: number): number => t * t;
