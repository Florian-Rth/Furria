export const TIMELINE_ROW_LABELS = {
  ruler: 'Zeit',
  wave: 'Musik',
  steps: 'Schritte',
  videos: 'Videos',
} as const;

export const hiddenBlocksTitleOf = (count: number): string => `+${count}`;

export const hiddenVideosLabelOf = (count: number): string =>
  count === 1
    ? '1 weiteres Video, alle Videos zeigen'
    : `${count} weitere Videos, alle Videos zeigen`;
