import type { TimelineRange } from '../models/music-timeline';

export const MOST_BLOCK_ROWS = 3;

interface RangedBlock {
  key: string;
  range: TimelineRange;
  selected: boolean;
}

export interface RowedBlock<TBlock extends RangedBlock> {
  block: TBlock;
  row: number;
}

export interface HiddenBlocks {
  key: string;
  range: TimelineRange;
  count: number;
  row: number;
}

export interface StackedBlocks<TBlock extends RangedBlock> {
  shown: readonly RowedBlock<TBlock>[];
  hidden: readonly HiddenBlocks[];
  rows: number;
}

const overlaps = (left: TimelineRange, right: TimelineRange): boolean =>
  left.start < right.end && right.start < left.end;

const placingOrderOf = <TBlock extends RangedBlock>(blocks: readonly TBlock[]): TBlock[] => [
  ...blocks.filter((block) => block.selected),
  ...blocks
    .filter((block) => !block.selected)
    .toSorted((left, right) => left.range.start - right.range.start),
];

const rowedOf = <TBlock extends RangedBlock>(blocks: readonly TBlock[]): RowedBlock<TBlock>[] => {
  const taken: TimelineRange[][] = [];

  return placingOrderOf(blocks).map((block) => {
    const free = taken.findIndex((ranges) =>
      ranges.every((range) => !overlaps(range, block.range)),
    );
    const row = free === -1 ? taken.length : free;
    taken[row] = [...(taken[row] ?? []), block.range];

    return { block, row };
  });
};

const hiddenOf = (ranges: readonly TimelineRange[], row: number): HiddenBlocks[] => {
  const clusters: HiddenBlocks[] = [];
  for (const range of ranges.toSorted((left, right) => left.start - right.start)) {
    const last = clusters.at(-1);
    if (last !== undefined && range.start <= last.range.end) {
      last.range = { start: last.range.start, end: Math.max(last.range.end, range.end) };
      last.count += 1;
    } else {
      clusters.push({ key: `hidden-${range.start}`, range, count: 1, row });
    }
  }

  return clusters;
};

export const stackedBlocksOf = <TBlock extends RangedBlock>(
  blocks: readonly TBlock[],
): StackedBlocks<TBlock> => {
  const rowed = rowedOf(blocks);
  const rows = Math.max(1, ...rowed.map(({ row }) => row + 1));
  if (rows <= MOST_BLOCK_ROWS) {
    return { shown: rowed, hidden: [], rows };
  }

  const lastRow = MOST_BLOCK_ROWS - 1;

  return {
    shown: rowed.filter(({ row }) => row < lastRow),
    hidden: hiddenOf(
      rowed.filter(({ row }) => row >= lastRow).map(({ block }) => block.range),
      lastRow,
    ),
    rows: MOST_BLOCK_ROWS,
  };
};
