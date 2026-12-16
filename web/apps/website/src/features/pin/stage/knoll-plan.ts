import type { PinPartLabelId } from '../pin-content';
import { PIN_PART_LABEL_ORDER } from '../pin-content';

export interface KnollItem {
  kind: PinPartLabelId;
  width: number;
  height: number;
  order: number;
}

export interface KnollCaption {
  kind: PinPartLabelId;
  x: number;
  y: number;
}

export interface KnollLayout {
  centres: readonly (readonly [number, number])[];
  captions: readonly KnollCaption[];
  width: number;
  height: number;
}

export interface KnollFrame {
  aspect: number;
  heightPx: number;
  captionPx: number;
  captionWidthPx: number;
}

const ITEM_GAP = 1;
const ROW_GAP = 1.2;
const GROUP_GAP = 2.4;
const GRID = 0.5;
const WIDTH_STEP = 1.5;
const MAX_WIDTH = 140;
const MAX_COLUMNS = 3;
const COLUMN_GAP = 6;

interface Placed {
  index: number;
  x: number;
  y: number;
}

interface Packed {
  placed: Placed[];
  captions: KnollCaption[];
  width: number;
  height: number;
  balance: number;
}

const BALANCE_WEIGHT = 0.3;

const scaleOf = (packed: Packed, frame: KnollFrame): number =>
  frame.heightPx / Math.max(packed.height, packed.width / frame.aspect);

const scoreOf = (packed: Packed, frame: KnollFrame): number =>
  scaleOf(packed, frame) * (1 - BALANCE_WEIGHT + BALANCE_WEIGHT * packed.balance);

const splitCache = new Map<string, number[][]>();

const snap = (value: number): number => Math.round(value / GRID) * GRID;

const sortedByKind = (items: readonly KnollItem[]): Map<PinPartLabelId, number[]> => {
  const byKind = new Map<PinPartLabelId, number[]>();
  for (const kind of PIN_PART_LABEL_ORDER) {
    const indices = items
      .map((item, index) => ({ item, index }))
      .filter((entry) => entry.item.kind === kind)
      .sort(
        (a, b) =>
          a.item.order - b.item.order ||
          b.item.height - a.item.height ||
          b.item.width - a.item.width,
      )
      .map((entry) => entry.index);
    if (indices.length > 0) {
      byKind.set(kind, indices);
    }
  }
  return byKind;
};

const rowsOf = (
  indices: readonly number[],
  items: readonly KnollItem[],
  limit: number,
): number[][] => {
  const rows: number[][] = [];
  let row: number[] = [];
  let used = 0;
  for (const index of indices) {
    const width = items[index]?.width ?? 0;
    if (row.length > 0 && used + ITEM_GAP + width > limit) {
      rows.push(row);
      row = [];
      used = 0;
    }
    used += (row.length > 0 ? ITEM_GAP : 0) + width;
    row.push(index);
  }
  if (row.length > 0) {
    rows.push(row);
  }
  return balancedRowsOf(rows, indices, items, limit);
};

const rowWidthOf = (row: readonly number[], items: readonly KnollItem[]): number =>
  row.reduce((sum, index) => sum + (items[index]?.width ?? 0), 0) + ITEM_GAP * (row.length - 1);

const balancedRowsOf = (
  greedy: number[][],
  indices: readonly number[],
  items: readonly KnollItem[],
  limit: number,
): number[][] => {
  if (greedy.length < 2) {
    return greedy;
  }
  const perRow = Math.ceil(indices.length / greedy.length);
  const balanced: number[][] = [];
  for (let start = 0; start < indices.length; start += perRow) {
    balanced.push(indices.slice(start, start + perRow));
  }
  const fits =
    balanced.length === greedy.length && balanced.every((row) => rowWidthOf(row, items) <= limit);
  return fits ? balanced : greedy;
};

interface Block {
  kind: PinPartLabelId;
  placed: Placed[];
  width: number;
  height: number;
  captionY: number;
}

const blockOf = (
  kind: PinPartLabelId,
  indices: readonly number[],
  items: readonly KnollItem[],
  limit: number,
  captionMm: number,
): Block => {
  const placed: Placed[] = [];
  let top = 0;
  let widest = 0;
  for (const row of rowsOf(indices, items, limit)) {
    const rowHeight = Math.max(...row.map((index) => items[index]?.height ?? 0));
    const rowWidth =
      row.reduce((sum, index) => sum + (items[index]?.width ?? 0), 0) + ITEM_GAP * (row.length - 1);
    widest = Math.max(widest, rowWidth);
    let pen = -rowWidth / 2;
    for (const index of row) {
      const width = items[index]?.width ?? 0;
      placed.push({ index, x: pen + width / 2, y: top - rowHeight / 2 });
      pen += width + ITEM_GAP;
    }
    top -= rowHeight + ROW_GAP;
  }
  top += ROW_GAP;
  return { kind, placed, width: widest, height: -top + captionMm, captionY: top - 0.4 };
};

const columnSplits = (count: number, columns: number): number[][] => {
  const key = `${count}|${columns}`;
  const cached = splitCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const splits: number[][] = [];
  if (columns === 1) {
    splits.push([count]);
  } else {
    for (let first = 1; first < count; first += 1) {
      for (const rest of columnSplits(count - first, columns - 1)) {
        splits.push([first, ...rest]);
      }
    }
  }
  splitCache.set(key, splits);
  return splits;
};

type FooterOf = (width: number) => Block;

const arrange = (
  blocks: readonly Block[],
  sizes: readonly number[],
  minWidth: number,
  footerOf: FooterOf | null,
): Packed => {
  const placed: Placed[] = [];
  const captions: KnollCaption[] = [];
  const columns: Block[][] = [];
  let cursor = 0;
  for (const size of sizes) {
    columns.push(blocks.slice(cursor, cursor + size));
    cursor += size;
  }
  const widths = columns.map((column) => Math.max(minWidth, ...column.map((block) => block.width)));
  const heights = columns.map(
    (column) =>
      column.reduce((sum, block) => sum + block.height, 0) + GROUP_GAP * (column.length - 1),
  );
  const columnsWidth =
    widths.reduce((sum, value) => sum + value, 0) + COLUMN_GAP * (columns.length - 1);
  const columnsHeight = Math.max(...heights);
  const footer = footerOf?.(columnsWidth) ?? null;
  const width = Math.max(columnsWidth, footer?.width ?? 0);
  const height = columnsHeight + (footer === null ? 0 : GROUP_GAP + footer.height);
  let left = -columnsWidth / 2;
  columns.forEach((column, index) => {
    const columnWidth = widths[index] ?? 0;
    const centreX = left + columnWidth / 2;
    let top = height / 2;
    for (const block of column) {
      for (const entry of block.placed) {
        placed.push({ index: entry.index, x: snap(centreX + entry.x), y: snap(top + entry.y) });
      }
      captions.push({ kind: block.kind, x: centreX, y: top + block.captionY });
      top -= block.height + GROUP_GAP;
    }
    left += columnWidth + COLUMN_GAP;
  });
  if (footer !== null) {
    const top = height / 2 - columnsHeight - GROUP_GAP;
    for (const entry of footer.placed) {
      placed.push({ index: entry.index, x: snap(entry.x), y: snap(top + entry.y) });
    }
    captions.push({ kind: footer.kind, x: 0, y: top + footer.captionY });
  }
  const lowest = Math.min(...heights);
  return {
    placed,
    captions,
    width,
    height,
    balance: columnsHeight > 0 ? lowest / columnsHeight : 1,
  };
};

const pack = (
  byKind: ReadonlyMap<PinPartLabelId, number[]>,
  items: readonly KnollItem[],
  limit: number,
  captionMm: number,
  frame: KnollFrame,
): Packed => {
  const minWidth = (captionMm * frame.captionWidthPx) / frame.captionPx;
  const blocks: Block[] = [];
  let footerKind: PinPartLabelId | null = null;
  let footerCount = 0;
  for (const [kind, indices] of byKind) {
    blocks.push(blockOf(kind, indices, items, limit, captionMm));
    if (indices.length > footerCount) {
      footerCount = indices.length;
      footerKind = kind;
    }
  }
  const footerIndices = footerKind === null ? [] : (byKind.get(footerKind) ?? []);
  const rest = blocks.filter((block) => block.kind !== footerKind);
  const footerOf: FooterOf = (width) =>
    blockOf(footerKind ?? 'bristles', footerIndices, items, Math.max(width, limit), captionMm);
  let best: Packed | null = null;
  let bestScore = 0;
  const consider = (packed: Packed): void => {
    const score = scoreOf(packed, frame);
    if (score > bestScore) {
      best = packed;
      bestScore = score;
    }
  };
  for (let columns = 1; columns <= Math.min(MAX_COLUMNS, blocks.length); columns += 1) {
    for (const sizes of columnSplits(blocks.length, columns)) {
      consider(arrange(blocks, sizes, minWidth, null));
    }
    if (footerKind !== null && columns <= rest.length) {
      for (const sizes of columnSplits(rest.length, columns)) {
        consider(arrange(rest, sizes, minWidth, footerOf));
      }
    }
  }
  return best ?? arrange(blocks, [blocks.length], minWidth, null);
};

const packFor = (
  byKind: ReadonlyMap<PinPartLabelId, number[]>,
  items: readonly KnollItem[],
  limit: number,
  frame: KnollFrame,
): Packed => {
  let captionMm = 3;
  let packed = pack(byKind, items, limit, captionMm, frame);
  for (let pass = 0; pass < 2; pass += 1) {
    captionMm = frame.captionPx / scaleOf(packed, frame);
    packed = pack(byKind, items, limit, captionMm, frame);
  }
  return packed;
};

export const planKnoll = (items: readonly KnollItem[], frame: KnollFrame): KnollLayout => {
  const byKind = sortedByKind(items);
  const narrowest = Math.max(...items.map((item) => item.width));
  let best = packFor(byKind, items, narrowest, frame);
  let bestScale = scoreOf(best, frame);
  for (let limit = narrowest + WIDTH_STEP; limit <= MAX_WIDTH; limit += WIDTH_STEP) {
    const packed = packFor(byKind, items, limit, frame);
    const scale = scoreOf(packed, frame);
    if (scale > bestScale) {
      best = packed;
      bestScale = scale;
    }
  }
  const centres: [number, number][] = items.map(() => [0, 0]);
  for (const entry of best.placed) {
    centres[entry.index] = [entry.x, entry.y];
  }
  return {
    centres,
    captions: best.captions,
    width: best.width,
    height: best.height,
  };
};
