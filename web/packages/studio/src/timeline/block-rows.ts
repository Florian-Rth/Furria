import type { TimelineRange } from '../models/music-timeline';

export interface RowedBlocks {
  rowOf: ReadonlyMap<string, number>;
  rows: number;
}

interface RangedBlock {
  key: string;
  range: TimelineRange;
}

export const blockRowsOf = (blocks: readonly RangedBlock[]): RowedBlocks => {
  const rowEnds: number[] = [];
  const rowOf = new Map<string, number>();

  for (const block of blocks.toSorted((left, right) => left.range.start - right.range.start)) {
    const free = rowEnds.findIndex((end) => end <= block.range.start);
    const row = free === -1 ? rowEnds.length : free;
    rowEnds[row] = block.range.end;
    rowOf.set(block.key, row);
  }

  return { rowOf, rows: Math.max(1, rowEnds.length) };
};
