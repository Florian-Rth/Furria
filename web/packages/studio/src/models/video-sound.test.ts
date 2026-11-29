import type { StudioVideo } from '@furria/studio/studio-schemas';
import { soundClipOf, soundSegmentOf } from '@furria/studio/video-sound';
import { describe, expect, it } from 'vitest';

const video = (patch: Partial<StudioVideo>): StudioVideo => ({
  videoId: 4,
  mediaItemId: 40,
  name: null,
  state: 'ready',
  durationSeconds: 30,
  startSeconds: 10,
  placement: 'onTimeline',
  filmedAt: '2026-11-01T18:00:00+01:00',
  preferredAt: null,
  needsCheck: false,
  urls: { video: '/v', compact: '/c', poster: '/p', peaks: '/k' },
  ...patch,
});

describe('soundClipOf', () => {
  it.each([
    [{ durationSeconds: 25 }, { startSeconds: 0, endSeconds: 25 }],
    [{ durationSeconds: null }, null],
  ])('takes the whole soundtrack of %o', (patch, clip) => {
    expect(soundClipOf(video(patch))).toEqual(clip);
  });
});

describe('soundSegmentOf', () => {
  it('lays the whole soundtrack where the video plays against the music', () => {
    const segment = soundSegmentOf(video({}), { startSeconds: 0, endSeconds: 30 }, 10);

    expect(segment).toMatchObject({
      mediaItemId: 40,
      sourceStart: 0,
      sourceEnd: 30,
      timelineStart: 10,
      timelineEnd: 40,
    });
  });
});
