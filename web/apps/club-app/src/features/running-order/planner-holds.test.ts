import { describe, expect, it } from 'vitest';
import type { Suggestion, SuggestionHold } from '@/features/running-order/schemas';
import type { DraftLine, RunningOrderDraft } from '@/features/running-order/types';
import type { HoldRow } from './planner-holds';
import { holdRowsOf, relaxHold } from './planner-holds';

const line = (actId: number, options: Partial<DraftLine> = {}): DraftLine => ({
  key: `act:${actId}`,
  lineId: null,
  act: { actId, name: `Auftritt ${actId}`, actKind: null, group: null, cast: [] },
  placed: true,
  pinned: false,
  blockKey: null,
  ...options,
});

const draft: RunningOrderDraft = {
  version: 1,
  lines: [
    line(1, { pinned: true }),
    line(2, { blockKey: 4 }),
    line(3, { blockKey: 4 }),
    line(4),
    line(5, { placed: false }),
  ],
  rules: [
    {
      ruleKey: 'rule:9',
      ruleId: 9,
      kind: 'before',
      strength: 'must',
      actId: 4,
      otherActId: 1,
    },
    {
      ruleKey: 'rule:10',
      ruleId: 10,
      kind: 'last',
      strength: 'prefer',
      actId: 4,
      otherActId: null,
    },
  ],
  actWishes: [
    { actWishId: 21, actId: 2, kind: 'first', strength: 'must' },
    { actWishId: 22, actId: 3, kind: 'last', strength: 'must' },
  ],
  suspendedActWishIds: [22],
  spreadKinds: [
    { actKindId: 31, name: 'Tanz', spread: 'must' },
    { actKindId: 32, name: 'Büttenrede', spread: 'prefer' },
  ],
  pausedActKindIds: [32],
};

const row = (options: Partial<HoldRow>): HoldRow => ({
  id: 'hold',
  kind: 'pin',
  lineKey: null,
  blockKeys: [],
  ruleKey: null,
  actWishId: null,
  actKindId: null,
  held: 1,
  without: 0,
  ...options,
});

describe('relaxHold', () => {
  it('turns a must rule into a preferred one and leaves the others', () => {
    const relaxed = relaxHold(draft, row({ kind: 'mustRule', ruleKey: 'rule:9' }));

    expect(relaxed.rules.map((rule) => rule.strength)).toEqual(['prefer', 'prefer']);
  });

  it('pauses a must-spread kind for this evening only', () => {
    const relaxed = relaxHold(draft, row({ kind: 'mustSpread', actKindId: 31 }));

    expect([...relaxed.pausedActKindIds].sort()).toEqual([31, 32]);
    expect(relaxed.spreadKinds).toEqual(draft.spreadKinds);
  });
});

describe('holdRowsOf', () => {
  const suggestion = (holds: SuggestionHold[]): Suggestion => ({
    order: [],
    moves: [],
    conflictsBefore: 3,
    hintsBefore: 0,
    conflictsAfter: 3,
    hintsAfter: 0,
    costBefore: 0,
    costAfter: 0,
    roomBefore: 0,
    roomAfter: 0,
    steps: [],
    proven: true,
    holds,
    holdsUnavoidable: false,
  });
  const spreadHold = (actKindId: number): SuggestionHold => ({
    kind: 'mustSpread',
    lineKey: null,
    blockKey: null,
    ruleIndex: null,
    actWishId: null,
    actKindId,
    conflictsWithout: 1,
  });

  it.each<{ label: string; actKindId: number; relaxable: number[] }>([
    { label: 'a running must-spread kind', actKindId: 31, relaxable: [31] },
    { label: 'a paused kind', actKindId: 32, relaxable: [] },
    { label: 'an unknown kind', actKindId: 99, relaxable: [] },
  ])('offers $label to relax as $relaxable', ({ actKindId, relaxable }) => {
    const rows = holdRowsOf(draft, suggestion([spreadHold(actKindId)]));

    expect(rows.map((hold) => hold.actKindId)).toEqual(relaxable);
  });
});
