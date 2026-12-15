import type { KkChipTone } from '@furria/ui/KkChip';
import type { ClothingOrderStatus } from './clothing-enums';
import type { MyClothingOrderLine } from './schemas';

export type ClothingLineWord = 'ordered' | 'waiting' | 'ready' | 'pickedUp' | 'cancelled';

export interface ClothingLineGroup {
  key: string;
  line: MyClothingOrderLine;
  word: ClothingLineWord;
  quantity: number;
  cancellableLineId: number | null;
}

export const lineWordOf = (line: MyClothingOrderLine): ClothingLineWord => {
  if (line.state === 'cancelled') {
    return 'cancelled';
  }
  if (line.state === 'handedOut') {
    return 'pickedUp';
  }
  if (line.isReady) {
    return 'ready';
  }

  return line.supply === 'waiting' ? 'waiting' : 'ordered';
};

export const lineGroupsOf = (lines: readonly MyClothingOrderLine[]): ClothingLineGroup[] => {
  const groups = new Map<string, ClothingLineGroup>();

  for (const line of lines) {
    const word = lineWordOf(line);
    const key = `${line.clothingVariantId}:${line.design?.clothingDesignId ?? 'plain'}:${word}`;
    const held = groups.get(key);
    const cancellable = line.isCancellableByMember ? line.clothingOrderLineId : null;

    groups.set(
      key,
      held === undefined
        ? { key, line, word, quantity: 1, cancellableLineId: cancellable }
        : {
            ...held,
            quantity: held.quantity + 1,
            cancellableLineId: cancellable ?? held.cancellableLineId,
          },
    );
  }

  return [...groups.values()];
};

export const STATUS_TONES: Record<ClothingOrderStatus, KkChipTone> = {
  ordered: 'neutral',
  ready: 'green',
  partlyReady: 'green',
  partlyPickedUp: 'blue',
  pickedUp: 'ink',
  cancelled: 'neutral',
};

export const LINE_WORD_TONES: Record<ClothingLineWord, KkChipTone> = {
  ordered: 'neutral',
  waiting: 'gold',
  ready: 'green',
  pickedUp: 'ink',
  cancelled: 'neutral',
};

export const groupPriceCentsOf = (group: ClothingLineGroup): number =>
  (group.line.unitPriceCents + group.line.printPriceCents) * group.quantity;

const THUMB_COUNT = 4;

export const orderThumbsOf = (lines: readonly MyClothingOrderLine[]): MyClothingOrderLine[] => {
  const seen = new Set<number>();

  return lines
    .filter((line) => {
      if (seen.has(line.clothingVariantId)) {
        return false;
      }
      seen.add(line.clothingVariantId);
      return true;
    })
    .slice(0, THUMB_COUNT);
};

export const unitsOf = (lines: readonly MyClothingOrderLine[]): number => {
  const live = lines.filter((line) => line.state !== 'cancelled').length;

  return live === 0 ? lines.length : live;
};
