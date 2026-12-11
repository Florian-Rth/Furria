import { describe, expect, it } from 'vitest';
import {
  adoptMadeActs,
  applySuggestion,
  bodyOf,
  currentKeyOf,
  draftOf,
  dropLine,
  formBlock,
  moveUnit,
  orderOf,
  pickActs,
  pickGroup,
  togglePin,
  unplace,
} from './running-order-ops';
import type {
  ActGroup,
  ActWish,
  CatalogueAct,
  LineKey,
  RunningOrderResponse,
  Suggestion,
} from './schemas';
import type { DraftLine, RunningOrderDraft } from './types';

interface LineOptions {
  placed?: boolean;
  pinned?: boolean;
  blockKey?: number | null;
  cast?: number[];
}

const act = (actId: number, options: LineOptions = {}): DraftLine => ({
  key: `act:${actId}`,
  lineId: null,
  act: {
    actId,
    name: `Auftritt ${actId}`,
    actKind: null,
    group: null,
    cast: (options.cast ?? []).map((personId) => ({
      personId,
      firstName: 'Vorname',
      lastName: 'Nachname',
      portrait: null,
      absent: false,
    })),
  },
  placed: options.placed ?? true,
  pinned: options.pinned ?? false,
  blockKey: options.blockKey ?? null,
});

const evening = (lines: DraftLine[], actWishes: ActWish[] = []): RunningOrderDraft => ({
  version: 3,
  lines,
  rules: [],
  actWishes,
  suspendedActWishIds: [],
  spreadKinds: [],
  pausedActKindIds: [],
});

const catalogueAct = (actId: number, wishes: ActWish[] = []): CatalogueAct => ({
  actId,
  name: `Auftritt ${actId}`,
  actKind: null,
  group: null,
  sessionYear: null,
  closed: false,
  archived: false,
  cast: [],
  wishes,
});

const lineState = (
  draft: RunningOrderDraft,
): { key: LineKey; placed: boolean; pinned: boolean; blockKey: number | null }[] =>
  draft.lines.map(({ key, placed, pinned, blockKey }) => ({ key, placed, pinned, blockKey }));

describe('draftOf and bodyOf', () => {
  const response: RunningOrderResponse = {
    eventId: 9,
    version: 4,
    confirmedAt: null,
    changedSinceConfirmed: false,
    lines: [
      {
        lineId: 11,
        act: { actId: 2, name: 'B', actKind: null, group: null, cast: [] },
        position: 1,
        pinned: true,
        blockKey: null,
      },
      {
        lineId: 13,
        act: { actId: 1, name: 'A', actKind: null, group: null, cast: [] },
        position: 0,
        pinned: false,
        blockKey: null,
      },
      {
        lineId: 14,
        act: { actId: 3, name: 'C', actKind: null, group: null, cast: [] },
        position: null,
        pinned: false,
        blockKey: null,
      },
    ],
    rules: [
      {
        ruleId: 5,
        kind: 'before',
        strength: 'must',
        actId: 1,
        otherActId: 2,
      },
    ],
    actWishes: [
      { actWishId: 6, actId: 1, kind: 'first', strength: 'prefer', suspended: true },
      { actWishId: 7, actId: 2, kind: 'last', strength: 'must', suspended: false },
    ],
    spreadKinds: [
      { actKindId: 3, name: 'Tanz', spread: 'must', paused: true },
      { actKindId: 4, name: 'Büttenrede', spread: 'prefer', paused: false },
    ],
    findings: [],
  };

  it('writes dense positions and leaves unplaced lines without one', () => {
    expect(bodyOf(draftOf(response))).toEqual({
      version: 4,
      lines: [
        { actId: 1, position: 0, pinned: false, blockKey: null },
        { actId: 2, position: 1, pinned: true, blockKey: null },
        { actId: 3, position: null, pinned: false, blockKey: null },
      ],
      rules: [{ kind: 'before', strength: 'must', actId: 1, otherActId: 2 }],
      suspendedActWishIds: [6],
      pausedActKindIds: [3],
    });
  });
});

describe('moveUnit', () => {
  it.each<{ label: string; draft: RunningOrderDraft; key: LineKey; to: number; order: LineKey[] }>([
    {
      label: 'a pinned line keeps its index while others pass it',
      draft: evening([act(1), act(2, { pinned: true }), act(3)]),
      key: 'act:1',
      to: 2,
      order: ['act:3', 'act:2', 'act:1'],
    },
    {
      label: 'a block moves whole',
      draft: evening([act(1), act(2, { blockKey: 1 }), act(3, { blockKey: 1 }), act(4)]),
      key: 'act:3',
      to: 0,
      order: ['act:2', 'act:3', 'act:1', 'act:4'],
    },
    {
      label: 'a block lands next to a pinned line when it cannot straddle it',
      draft: evening([
        act(1, { blockKey: 1 }),
        act(2, { blockKey: 1 }),
        act(3),
        act(4, { pinned: true }),
        act(5),
        act(6),
      ]),
      key: 'act:1',
      to: 3,
      order: ['act:3', 'act:5', 'act:6', 'act:4', 'act:1', 'act:2'],
    },
  ])('$label', ({ draft, key, to, order }) => {
    expect(orderOf(moveUnit(draft, key, to))).toEqual(order);
  });
});

describe('togglePin', () => {
  it.each<{ label: string; draft: RunningOrderDraft; key: LineKey; pinned: boolean[] }>([
    {
      label: 'pins the whole block',
      draft: evening([act(1, { blockKey: 1 }), act(2, { blockKey: 1 }), act(3)]),
      key: 'act:2',
      pinned: [true, true, false],
    },
  ])('$label', ({ draft, key, pinned }) => {
    expect(togglePin(draft, key).lines.map((line) => line.pinned)).toEqual(pinned);
  });
});

describe('formBlock', () => {
  it.each<{
    label: string;
    draft: RunningOrderDraft;
    from: LineKey;
    to: LineKey;
    blocks: (number | null)[];
    pinned: boolean[];
  }>([
    {
      label: 'merges an overlapping block',
      draft: evening([act(1), act(2, { blockKey: 4 }), act(3, { blockKey: 4 }), act(4)]),
      from: 'act:1',
      to: 'act:2',
      blocks: [4, 4, 4, null],
      pinned: [false, false, false, false],
    },
    {
      label: 'pins all when one member is pinned',
      draft: evening([act(1, { pinned: true }), act(2), act(3)]),
      from: 'act:1',
      to: 'act:2',
      blocks: [1, 1, null],
      pinned: [true, true, false],
    },
  ])('$label', ({ draft, from, to, blocks, pinned }) => {
    const formed = formBlock(draft, from, to);

    expect([
      formed.lines.map((line) => line.blockKey),
      formed.lines.map((line) => line.pinned),
    ]).toEqual([blocks, pinned]);
  });
});

describe('unplace and place', () => {
  it('takes a line out of its block and frees a lonely partner', () => {
    const draft = evening([act(1, { blockKey: 1 }), act(2, { blockKey: 1 }), act(3)]);

    expect(lineState(unplace(draft, 'act:1'))).toEqual([
      { key: 'act:2', placed: true, pinned: false, blockKey: null },
      { key: 'act:3', placed: true, pinned: false, blockKey: null },
      { key: 'act:1', placed: false, pinned: false, blockKey: null },
    ]);
  });

  it('keeps a pinned line at its index when a line before it leaves', () => {
    const draft = evening([act(1), act(2), act(3, { pinned: true }), act(4)]);

    expect(orderOf(unplace(draft, 'act:1'))).toEqual(['act:2', 'act:4', 'act:3']);
  });
});

describe('pickActs', () => {
  it.each<{
    label: string;
    draft: RunningOrderDraft;
    catalogue: CatalogueAct[];
    picks: number[];
    order: LineKey[];
  }>([
    {
      label: 'puts a first wish at the front',
      draft: evening([act(1), act(2)]),
      catalogue: [catalogueAct(3, [{ actWishId: 1, actId: 3, kind: 'first', strength: 'must' }])],
      picks: [3],
      order: ['act:3', 'act:1', 'act:2'],
    },
    {
      label: 'keeps a last-wish act last behind new ones',
      draft: evening(
        [act(1), act(2)],
        [{ actWishId: 1, actId: 2, kind: 'last', strength: 'must' }],
      ),
      catalogue: [catalogueAct(3)],
      picks: [3],
      order: ['act:1', 'act:3', 'act:2'],
    },
    {
      label: 'leaves archived acts out of a copied evening',
      draft: evening([act(1)]),
      catalogue: [catalogueAct(2), { ...catalogueAct(3), archived: true }],
      picks: [2, 3],
      order: ['act:1', 'act:2'],
    },
  ])('$label', ({ draft, catalogue, picks, order }) => {
    expect(orderOf(pickActs(draft, catalogue, picks))).toEqual(order);
  });
});

describe('dropLine', () => {
  it('removes the line, its wishes and the rules naming it', () => {
    const draft: RunningOrderDraft = {
      ...evening([act(1), act(2)], [{ actWishId: 5, actId: 1, kind: 'first', strength: 'must' }]),
      rules: [
        {
          ruleKey: 'rule:1',
          ruleId: 1,
          kind: 'before',
          strength: 'must',
          actId: 2,
          otherActId: 1,
        },
      ],
      suspendedActWishIds: [5],
    };
    const dropped = dropLine(draft, 'act:1');

    expect([
      orderOf(dropped),
      dropped.rules,
      dropped.actWishes,
      dropped.suspendedActWishIds,
    ]).toEqual([['act:2'], [], [], []]);
  });
});

describe('applySuggestion', () => {
  const suggestion: Suggestion = {
    order: ['act:3', 'act:1', 'act:2'],
    moves: [{ lineKey: 'act:3', from: 2, to: 0, resolved: [], roomFor: [] }],
    costBefore: 0,
    costAfter: 0,
    roomBefore: 0,
    roomAfter: 0,
    steps: [],
    proven: true,
    holds: [],
    holdsUnavoidable: false,
    conflictsBefore: 1,
    hintsBefore: 0,
    conflictsAfter: 0,
    hintsAfter: 0,
  };

  it.each<{
    label: string;
    draft: RunningOrderDraft;
    lineKeys?: LineKey[];
    order: LineKey[];
  }>([
    {
      label: 'applies only the chosen moves',
      draft: evening([act(1), act(2), act(3)]),
      lineKeys: ['act:1'],
      order: ['act:1', 'act:2', 'act:3'],
    },
    {
      label: 'falls back to moves when the order would shift a pin',
      draft: evening([act(1, { pinned: true }), act(2), act(3)]),
      order: ['act:1', 'act:3', 'act:2'],
    },
  ])('$label', ({ draft, lineKeys, order }) => {
    expect(orderOf(applySuggestion(draft, suggestion, lineKeys))).toEqual(order);
  });
});

const garde: ActGroup = { groupId: 7, name: 'Garde', tone: null, icon: null, picture: null };

describe('pickGroup', () => {
  it.each<{ label: string; draft: RunningOrderDraft; order: LineKey[] }>([
    {
      label: 'appends the group',
      draft: evening([act(1)]),
      order: ['act:1', 'group:7'],
    },
    {
      label: 'keeps a last-wish act last',
      draft: evening(
        [act(1), act(2)],
        [{ actWishId: 1, actId: 2, kind: 'last', strength: 'must' }],
      ),
      order: ['act:1', 'group:7', 'act:2'],
    },
    {
      label: 'places a group only once',
      draft: pickGroup(evening([act(1)]), garde),
      order: ['act:1', 'group:7'],
    },
  ])('$label', ({ draft, order }) => {
    expect(orderOf(pickGroup(draft, garde))).toEqual(order);
  });

  it('sends the group instead of an act', () => {
    const body = bodyOf(pickGroup(evening([act(1)]), garde));

    expect(body.lines.map(({ actId, groupId }) => ({ actId, groupId }))).toEqual([
      { actId: 1, groupId: undefined },
      { actId: undefined, groupId: 7 },
    ]);
  });
});

describe('adoptMadeActs', () => {
  const savedWith = (actIds: number[]): RunningOrderResponse => ({
    eventId: 9,
    version: 5,
    confirmedAt: null,
    changedSinceConfirmed: false,
    lines: actIds.map((actId, index) => ({
      lineId: 100 + actId,
      act: {
        actId,
        name: 'Garde',
        actKind: null,
        group: actId === 1 ? null : garde,
        cast: [],
      },
      position: index,
      pinned: false,
      blockKey: null,
    })),
    rules: [],
    actWishes: [],
    spreadKinds: [],
    findings: [],
  });

  it.each<{
    label: string;
    draft: RunningOrderDraft;
    saved: number[];
    lines: { key: LineKey; lineId: number | null; pinned: boolean }[];
  }>([
    {
      label: 'turns the group line into the made act and keeps its pin',
      draft: togglePin(pickGroup(evening([act(1)]), garde), 'group:7'),
      saved: [1, 40],
      lines: [
        { key: 'act:1', lineId: null, pinned: false },
        { key: 'act:40', lineId: 140, pinned: true },
      ],
    },
    {
      label: 'keeps the group line while the save did not carry it',
      draft: pickGroup(evening([act(1)]), garde),
      saved: [1],
      lines: [
        { key: 'act:1', lineId: null, pinned: false },
        { key: 'group:7', lineId: null, pinned: false },
      ],
    },
    {
      label: 'never takes an act the evening already holds',
      draft: pickGroup(
        evening([act(1), { ...act(40), act: { ...act(40).act, group: garde } }]),
        garde,
      ),
      saved: [1, 40],
      lines: [
        { key: 'act:1', lineId: null, pinned: false },
        { key: 'act:40', lineId: null, pinned: false },
        { key: 'group:7', lineId: null, pinned: false },
      ],
    },
  ])('$label', ({ draft, saved, lines }) => {
    const adopted = adoptMadeActs(draft, savedWith(saved));

    expect(adopted.lines.map(({ key, lineId, pinned }) => ({ key, lineId, pinned }))).toEqual(
      lines,
    );
  });
});

describe('currentKeyOf', () => {
  const made = { ...act(40), act: { ...act(40).act, group: garde } };

  it.each<{ label: string; draft: RunningOrderDraft; key: LineKey; current: LineKey }>([
    {
      label: 'follows a group to its made act',
      draft: evening([act(1), made]),
      key: 'group:7',
      current: 'act:40',
    },
    {
      label: 'keeps a group line still waiting',
      draft: pickGroup(evening([made]), garde),
      key: 'group:7',
      current: 'group:7',
    },
    { label: 'keeps an act key', draft: evening([act(1)]), key: 'act:1', current: 'act:1' },
  ])('$label', ({ draft, key, current }) => {
    expect(currentKeyOf(draft, key)).toBe(current);
  });
});

describe('pickActs with a waiting group line', () => {
  it('never adds the act of a group already placed as a group', () => {
    const draft = pickGroup(evening([act(1)]), garde);

    expect(orderOf(pickActs(draft, [{ ...catalogueAct(40), group: garde }], [40]))).toEqual([
      'act:1',
      'group:7',
    ]);
  });
});
