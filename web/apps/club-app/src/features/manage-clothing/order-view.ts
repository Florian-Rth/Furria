import type { KkChipTone } from '@furria/ui/KkChip';
import type { ClothingOrderStatus, ClothingSupply } from '@/features/clothing/clothing-enums';
import type { LineWord } from './clothing-hub-copy';
import { euroOf, LOAN_PRICE } from './clothing-hub-copy';
import type { ManagedClothingOrderLine } from './schemas';

const SUPPLY_WORDS: Record<ClothingSupply, LineWord> = {
  stock: 'reserved',
  waiting: 'waiting',
  batch: 'inBatch',
};

export const lineWordOf = (line: ManagedClothingOrderLine): LineWord => {
  if (line.state === 'cancelled') {
    return 'cancelled';
  }
  if (line.state === 'handedOut') {
    return 'handedOut';
  }
  if (line.isReady) {
    return 'ready';
  }

  return SUPPLY_WORDS[line.supply];
};

export const LINE_WORD_TONES: Record<LineWord, KkChipTone> = {
  ready: 'green',
  reserved: 'neutral',
  waiting: 'gold',
  inBatch: 'neutral',
  handedOut: 'ink',
  cancelled: 'neutral',
};

export const STATUS_TONES: Record<ClothingOrderStatus, KkChipTone> = {
  ordered: 'neutral',
  ready: 'green',
  partlyReady: 'green',
  partlyPickedUp: 'blue',
  pickedUp: 'ink',
  cancelled: 'neutral',
};

export const linePriceOf = (line: ManagedClothingOrderLine): string =>
  line.kind === 'loan' ? LOAN_PRICE : euroOf(line.unitPriceCents + line.printPriceCents);
