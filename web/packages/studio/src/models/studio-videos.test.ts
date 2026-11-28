import type { StudioVideo } from '@furria/studio/studio-schemas';
import { clampedVideoStartOf, videoForStepOf } from '@furria/studio/studio-videos';
import { describe, expect, it } from 'vitest';

const video = (patch: Partial<StudioVideo>): StudioVideo => ({
  videoId: 4,
  mediaItemId: 40,
  name: null,
  state: 'ready',
  durationSeconds: 30,
  startSeconds: 5,
  placement: 'onTimeline',
  filmedAt: '2026-11-01T18:00:00+01:00',
  preferredAt: null,
  urls: { video: '/v', compact: '/c', poster: '/p', peaks: '/k' },
  ...patch,
});

describe('clampedVideoStartOf', () => {
  it.each([
    [-40, -29.95],
    [130, 119.95],
  ])('rounds and keeps %s touching the music', (start, result) => {
    expect(clampedVideoStartOf(start, 30, 120)).toBeCloseTo(result);
  });
});

describe('videoForStepOf', () => {
  const step = { start: 10, end: 20 };

  it.each([
    [
      'the later filmed video',
      [
        video({ videoId: 1, filmedAt: '2026-11-01T18:00:00+01:00' }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00' }),
      ],
      2,
    ],
    [
      'a video taken for the steps after the other was filmed',
      [
        video({
          videoId: 1,
          filmedAt: '2026-11-01T18:00:00+01:00',
          preferredAt: '2026-11-10T09:00:00Z',
        }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00' }),
      ],
      1,
    ],
    [
      'a video filmed after the other was taken for the steps',
      [
        video({
          videoId: 1,
          filmedAt: '2026-11-01T18:00:00+01:00',
          preferredAt: '2026-11-05T09:00:00Z',
        }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00' }),
      ],
      2,
    ],
    [
      'the later upload of two filmed at the same moment',
      [
        video({ videoId: 3, filmedAt: '2026-11-01T17:00:00Z' }),
        video({ videoId: 2, filmedAt: '2026-11-01T18:00:00+01:00' }),
      ],
      3,
    ],
    [
      'an older video covering the step over a newer one covering less than half of it',
      [
        video({ videoId: 1 }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00', startSeconds: 16 }),
      ],
      1,
    ],
    [
      'a placed video over a newer one still being processed',
      [
        video({ videoId: 1 }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00', state: 'processing' }),
      ],
      1,
    ],
    [
      'a placed video over a newer one not on the music',
      [
        video({ videoId: 1 }),
        video({ videoId: 2, filmedAt: '2026-11-08T18:00:00+01:00', placement: 'cutAway' }),
      ],
      1,
    ],
  ])('puts %s on top', (_, videos, videoId) => {
    expect(videoForStepOf(videos, step)?.videoId).toBe(videoId);
  });

  it('finds no video when none covers half of the step', () => {
    expect(videoForStepOf([video({ startSeconds: 16 })], step)).toBeNull();
  });
});
