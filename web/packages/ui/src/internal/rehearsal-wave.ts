export interface WaveBar {
  key: string;
  height: string;
  delay: string;
}

const BAR_COUNT = 60;
const SEED = 7;
const LOWEST_PERCENT = 12;
const HIGHEST_PERCENT = 100;
const FIRST_DELAY_SECONDS = 0.15;
const DELAY_STEP_SECONDS = 0.006;

const nextSeed = (seed: number): number => (seed * 9301 + 49297) % 233280;

const envelopeAt = (index: number): number =>
  0.3 + 0.7 * Math.sqrt(Math.sin((Math.PI * index) / (BAR_COUNT - 1)));

const barOf = (index: number, seed: number): WaveBar => {
  const loudness = 0.35 + 0.65 * (seed / 233280);
  const percent = Math.min(
    HIGHEST_PERCENT,
    Math.max(LOWEST_PERCENT, loudness * envelopeAt(index) * 100),
  );

  return {
    key: `bar-${index}`,
    height: `${percent.toFixed(0)}%`,
    delay: `${(FIRST_DELAY_SECONDS + index * DELAY_STEP_SECONDS).toFixed(3)}s`,
  };
};

const waveBarsOf = (): readonly WaveBar[] => {
  const bars: WaveBar[] = [];
  let seed = SEED;

  for (let index = 0; index < BAR_COUNT; index += 1) {
    seed = nextSeed(seed);
    bars.push(barOf(index, seed));
  }

  return bars;
};

export const WAVE_BARS = waveBarsOf();
