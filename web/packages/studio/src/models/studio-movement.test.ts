import type { TimedKeyframe } from '@furria/studio/choreography-motion';
import { bentMoveOf } from '@furria/studio/studio-movement';
import { describe, expect, it } from 'vitest';

const key = (seconds: number, right: number, back = 0): TimedKeyframe => ({
  seconds,
  position: { rightMetres: right, backMetres: back },
  bend: null,
  easing: 'linear',
  facingDegrees: null,
});

const stage = { widthMetres: 10, depthMetres: 8 };

describe('bentMoveOf', () => {
  const track = [key(0, 0, 0), key(4, 4, 2)];

  it('bends the move through the dragged point, kept on the stage', () => {
    expect(bentMoveOf(track, 0, { rightMetres: 9, backMetres: 3 }, stage)[1]?.bend).toEqual({
      rightMetres: 5,
      backMetres: 3,
    });
  });
});
