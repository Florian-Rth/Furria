import { describe, expect, it } from 'vitest';
import { withActBack, withUpcoming } from './live-order';
import type { LiveDirectionEvent, LiveDirectionLine, LiveLineState } from './schemas';

const line = (actId: number, state: LiveLineState): LiveDirectionLine => ({
  actId,
  name: `Auftritt ${actId}`,
  actKind: null,
  group: null,
  cast: [],
  state,
});

const eventOf = (lines: LiveDirectionLine[], addableActIds: number[]): LiveDirectionEvent => ({
  eventId: 1,
  title: 'Prunksitzung',
  startsAt: '2027-02-06T19:00:00+01:00',
  state: 'live',
  evening: {
    liveEveningId: 1,
    trial: false,
    phase: 'onStage',
    version: 4,
    startedAt: '2027-02-06T19:05:00+01:00',
    endedAt: null,
  },
  lines,
  addableActs: addableActIds.map((actId) => ({
    actId,
    name: `Auftritt ${actId}`,
    actKind: null,
    group: null,
    cast: [],
  })),
  review: { rules: [], actWishes: [], spreadKinds: [], findings: [] },
  waitingPushes: [],
  monitors: [],
});

const statesOf = (event: LiveDirectionEvent): [number, LiveLineState][] =>
  event.lines.map((entry) => [entry.actId, entry.state]);

describe('withUpcoming', () => {
  const evening = eventOf(
    [line(1, 'done'), line(2, 'onStage'), line(3, 'next'), line(4, 'coming'), line(5, 'coming')],
    [9],
  );

  it.each<[string, number[], [number, LiveLineState][], number[]]>([
    [
      'a move makes the new first upcoming act the next one',
      [5, 3, 4],
      [
        [1, 'done'],
        [2, 'onStage'],
        [5, 'next'],
        [3, 'coming'],
        [4, 'coming'],
      ],
      [9],
    ],
    [
      'a taken-out act leaves the order and can be added again',
      [4, 5],
      [
        [1, 'done'],
        [2, 'onStage'],
        [4, 'next'],
        [5, 'coming'],
      ],
      [9, 3],
    ],
    [
      'an added act joins the order and is no longer addable',
      [3, 4, 5, 9],
      [
        [1, 'done'],
        [2, 'onStage'],
        [3, 'next'],
        [4, 'coming'],
        [5, 'coming'],
        [9, 'coming'],
      ],
      [],
    ],
  ])('%s', (_, actIds, states, addable) => {
    const next = withUpcoming(evening, actIds);

    expect(statesOf(next)).toEqual(states);
    expect(next.addableActs.map((act) => act.actId)).toEqual(addable);
  });
});

describe('withActBack', () => {
  it.each<[string, number[], number, number, number[]]>([
    ['puts the act back at its old place', [3, 5], 4, 1, [3, 4, 5]],
    ['puts it first when it was first', [3, 5], 4, 0, [4, 3, 5]],
    ['puts it last when the order has shrunk since', [3], 4, 2, [3, 4]],
    ['does not double an act that is back already', [3, 4, 5], 4, 0, [4, 3, 5]],
  ])('%s', (_, actIds, actId, at, expected) => {
    expect(withActBack(actIds, actId, at)).toEqual(expected);
  });
});
