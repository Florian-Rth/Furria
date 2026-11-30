import { percentOf } from '../../internal/score-paint';

export const stepBlockInset = '3px 1px 3px 1px';

export type KkTimelineRowKind = 'ruler' | 'parts' | 'steps' | 'videos';

export type KkTimelineRows = Readonly<Record<KkTimelineRowKind, boolean>>;

export type KkTimelineScale = 'compact' | 'regular';

export const TIMELINE_DENSITIES = {
  strip: { height: '3.25rem', wave: '1.5rem', scale: 'compact' },
  track: { height: '10rem', wave: '2rem', scale: 'regular' },
} as const satisfies Record<string, { height: string; wave: string; scale: KkTimelineScale }>;

export type KkTimelineDensity = keyof typeof TIMELINE_DENSITIES;

export const scaleOf = (density: KkTimelineDensity): KkTimelineScale =>
  TIMELINE_DENSITIES[density].scale;

export const LANE_VARS = {
  ruler: '--kk-timeline-ruler',
  parts: '--kk-timeline-parts',
  steps: '--kk-timeline-steps',
  videos: '--kk-timeline-videos',
} as const satisfies Record<KkTimelineRowKind, string>;

const ROW_SIZES: Record<KkTimelineScale, Record<KkTimelineRowKind, string>> = {
  compact: {
    ruler: '1rem',
    parts: '1.125rem',
    steps: '0.625rem',
    videos: '1.25rem',
  },
  regular: {
    ruler: '1.375rem',
    parts: '1.5rem',
    steps: '2.75rem',
    videos: '2rem',
  },
};

const ROW_KINDS: readonly KkTimelineRowKind[] = ['ruler', 'parts', 'steps', 'videos'];

export const rowVarsOf = (
  density: KkTimelineDensity,
  rows: KkTimelineRows,
): Record<string, string> => {
  const sizes = ROW_SIZES[scaleOf(density)];

  return Object.fromEntries(
    ROW_KINDS.map((kind) => [LANE_VARS[kind], rows[kind] ? sizes[kind] : '0rem']),
  );
};

export const EMPTY_ROW_VARS: Record<string, string> = Object.fromEntries(
  ROW_KINDS.map((kind) => [LANE_VARS[kind], '0rem']),
);

const below = (...kinds: readonly KkTimelineRowKind[]): string =>
  `calc(${kinds.map((kind) => `var(${LANE_VARS[kind]})`).join(' + ')})`;

export const SONG_BAND_VAR = '--kk-timeline-song-band';
export const SONG_BAND = '1.125rem';
const songBand = `var(${SONG_BAND_VAR}, 0rem)`;

export const timelineHeightOf = (density: KkTimelineDensity): string => {
  const { height, wave } = TIMELINE_DENSITIES[density];
  const lanes = ROW_KINDS.map((kind) => `var(${LANE_VARS[kind]})`).join(' + ');

  return `max(${height}, calc(${lanes} + ${songBand} + ${wave}))`;
};

export const waveTop = below('ruler', 'parts');
export const waveBottom = below('steps', 'videos');
export const stepsTop = `calc(100% - ${waveBottom})`;
export const stepsBottom = below('videos');
export const videosTop = `calc(100% - ${stepsBottom})`;

export type KkTimelineLaneKind = KkTimelineRowKind | 'wave';

export type KkTimelineLaneLabels = Readonly<Record<KkTimelineLaneKind, string>>;

export const LANE_KINDS: readonly KkTimelineLaneKind[] = [
  'ruler',
  'parts',
  'wave',
  'steps',
  'videos',
];

export const LANE_PLACES: Readonly<Record<KkTimelineLaneKind, { top: string; height: string }>> = {
  ruler: { top: '0rem', height: `var(${LANE_VARS.ruler})` },
  parts: { top: `var(${LANE_VARS.ruler})`, height: `var(${LANE_VARS.parts})` },
  wave: { top: waveTop, height: `calc(100% - ${waveTop} - ${waveBottom})` },
  steps: { top: stepsTop, height: `var(${LANE_VARS.steps})` },
  videos: { top: videosTop, height: `var(${LANE_VARS.videos})` },
};

export const shownLanesOf = (rows: KkTimelineRows): KkTimelineLaneKind[] =>
  LANE_KINDS.filter((kind) => kind === 'wave' || rows[kind]);

export const WAVE_EDGES = {
  top: `calc(${waveTop} + ${songBand})`,
  bottom: waveBottom,
} as const;

export const WAVE_HEIGHT = 100;
const WAVE_MID = WAVE_HEIGHT / 2;
const BAR_FILL = 0.72;
const BAR_FLOOR = 0.6;

export const wavePathOf = (bars: readonly number[]): string =>
  bars
    .map((value, index) => {
      const half = Math.max(BAR_FLOOR, value * (WAVE_MID - 2));
      const left = index + (1 - BAR_FILL) / 2;

      return `M${left.toFixed(2)} ${(WAVE_MID - half).toFixed(2)}h${BAR_FILL}v${(half * 2).toFixed(2)}h-${BAR_FILL}z`;
    })
    .join('');

export interface KkTimelineSpan {
  from: number;
  to: number;
}

export const spanPlaceOf = (span: KkTimelineSpan): { left: string; width: string } => ({
  left: percentOf(span.from),
  width: percentOf(span.to - span.from),
});
