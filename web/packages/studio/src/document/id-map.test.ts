import { describe, expect, it } from 'vitest';
import type { Studio } from '../models/studio-schemas';
import { NO_IDS, serverStudioOf, withLearnedId } from './id-map';

const local: Studio = {
  music: { lengthSeconds: 30 },
  songs: [],
  steps: [
    {
      stepId: 11,
      name: '',
      startSeconds: 0,
      endSeconds: 8,
      placement: 'onTimeline',
      endPlacement: 'onTimeline',
      startAnchor: null,
      endAnchor: null,
      startNeedsCheck: false,
      endNeedsCheck: false,
    },
    {
      stepId: -1,
      name: '',
      startSeconds: 8,
      endSeconds: 30,
      placement: 'onTimeline',
      endPlacement: 'onTimeline',
      startAnchor: null,
      endAnchor: null,
      startNeedsCheck: false,
      endNeedsCheck: false,
    },
  ],
  spots: [{ spotId: 31, number: 1, person: null }],
  videos: [],
  choreography: { version: 4, tracks: [{ spotId: 31, keyframes: [] }] },
  stage: null,
};

const ids = withLearnedId(NO_IDS, -1, 77);

describe('serverStudioOf', () => {
  it('names every learned item by its server id', () => {
    const server = serverStudioOf(local, ids);

    expect(server.steps.map((step) => step.stepId)).toEqual([11, 77]);
  });
});
