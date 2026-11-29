import { describe, expect, it } from 'vitest';
import { croppedStepsOf, stepsLosingMusicOf } from './song-crop';

const SECOND_SONG = { timelineStart: 30, timelineEnd: 60, sourceStart: 10 };

describe('croppedStepsOf', () => {
  it.each([
    {
      name: 'a step inside the song',
      step: { stepId: 1, startSeconds: 32, endSeconds: 40 },
      expected: [{ stepId: 1, startSeconds: 12, endSeconds: 20 }],
    },
    {
      name: 'a step ending on the song start belongs to the song before',
      step: { stepId: 1, startSeconds: 20, endSeconds: 30 },
      expected: [],
    },
    {
      name: 'a step starting on the song end belongs to the song after',
      step: { stepId: 1, startSeconds: 60, endSeconds: 70 },
      expected: [],
    },
    {
      name: 'a step ending on the song end',
      step: { stepId: 1, startSeconds: 50, endSeconds: 60 },
      expected: [{ stepId: 1, startSeconds: 30, endSeconds: 40 }],
    },
    {
      name: 'a step running into the next song keeps only its start',
      step: { stepId: 1, startSeconds: 55, endSeconds: 65 },
      expected: [{ stepId: 1, startSeconds: 35, endSeconds: null }],
    },
    {
      name: 'a step coming from the song before keeps only its end',
      step: { stepId: 1, startSeconds: 25, endSeconds: 35 },
      expected: [{ stepId: 1, startSeconds: null, endSeconds: 15 }],
    },
    {
      name: 'a step without music',
      step: { stepId: 1, startSeconds: null, endSeconds: null },
      expected: [],
    },
  ])('$name', ({ step, expected }) => {
    expect(croppedStepsOf(SECOND_SONG, [step])).toEqual(expected);
  });
});

describe('stepsLosingMusicOf', () => {
  it.each([
    {
      name: 'a step inside the new cut keeps its music',
      step: { stepId: 1, startSeconds: 12, endSeconds: 20 },
      cut: { startSeconds: 10, endSeconds: 40 },
      expected: [],
    },
    {
      name: 'a start before the new cut is lost',
      step: { stepId: 1, startSeconds: 12, endSeconds: 20 },
      cut: { startSeconds: 15, endSeconds: 40 },
      expected: [1],
    },
    {
      name: 'an end after the new cut is lost',
      step: { stepId: 1, startSeconds: 12, endSeconds: 20 },
      cut: { startSeconds: 10, endSeconds: 18 },
      expected: [1],
    },
    {
      name: 'a start on the new cut end is lost',
      step: { stepId: 1, startSeconds: 30, endSeconds: null },
      cut: { startSeconds: 10, endSeconds: 30 },
      expected: [1],
    },
    {
      name: 'an end on the new cut start is lost',
      step: { stepId: 1, startSeconds: null, endSeconds: 10 },
      cut: { startSeconds: 10, endSeconds: 30 },
      expected: [1],
    },
    {
      name: 'a border just outside the cut within the tolerance stays',
      step: { stepId: 1, startSeconds: 9.995, endSeconds: 30.005 },
      cut: { startSeconds: 10, endSeconds: 30 },
      expected: [],
    },
    {
      name: 'a step running into the next song keeps its music while its start stays',
      step: { stepId: 1, startSeconds: 25, endSeconds: null },
      cut: { startSeconds: 10, endSeconds: 28 },
      expected: [],
    },
  ])('$name', ({ step, cut, expected }) => {
    expect(stepsLosingMusicOf([step], cut)).toEqual(expected);
  });
});
