import type { StudioVideo } from '@furria/studio/studio-schemas';
import {
  boundedVideoStartOf,
  canPreferOf,
  clampedVideoStartOf,
  videoForStepOf,
} from '@furria/studio/studio-videos';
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
  needsCheck: false,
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

describe('boundedVideoStartOf', () => {
  it.each([
    ['keeps a hundredth of a second', 12.357, 12.357],
    ['keeps the start found by sound to the millisecond', 12.3474, 12.347],
    ['keeps the video touching the start of the music', -40, -29.95],
    ['keeps the video touching the end of the music', 130, 119.95],
  ])('%s', (_, start, result) => {
    expect(boundedVideoStartOf(start, 30, 120)).toBeCloseTo(result, 6);
  });
});

describe('canPreferOf', () => {
  it.each([
    [
      'loses a step it covers to a later video',
      video({ videoId: 1, startSeconds: 10, durationSeconds: 20 }),
      [
        video({ videoId: 1, startSeconds: 10, durationSeconds: 20 }),
        video({
          videoId: 2,
          startSeconds: 20,
          durationSeconds: 10,
          filmedAt: '2026-11-08T18:00:00+01:00',
        }),
      ],
      true,
    ],
    [
      'already wins every step it covers',
      video({
        videoId: 2,
        startSeconds: 20,
        durationSeconds: 10,
        filmedAt: '2026-11-08T18:00:00+01:00',
      }),
      [
        video({ videoId: 1, startSeconds: 10, durationSeconds: 20 }),
        video({
          videoId: 2,
          startSeconds: 20,
          durationSeconds: 10,
          filmedAt: '2026-11-08T18:00:00+01:00',
        }),
      ],
      false,
    ],
    [
      'covers no step',
      video({ videoId: 3, startSeconds: 40 }),
      [video({ videoId: 1, startSeconds: 10, durationSeconds: 20 })],
      false,
    ],
  ])('lets a video be taken when it %s', (_, taken, videos, expected) => {
    expect(
      canPreferOf(taken, videos, [
        { start: 10, end: 20 },
        { start: 20, end: 30 },
      ]),
    ).toBe(expected);
  });
});
