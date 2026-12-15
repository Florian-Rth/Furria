import type { KkChipTone } from '@furria/ui/KkChip';
import type { ClothingOrderStatus } from '@/features/clothing/clothing-enums';
import type { LineWord } from './clothing-hub-copy';
import { euroOf, LOAN_PRICE } from './clothing-hub-copy';
import type { ManagedClothingOrderLine } from './schemas';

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

  return line.supply === 'waiting' ? 'waiting' : 'reserved';
};

export const LINE_WORD_TONES: Record<LineWord, KkChipTone> = {
  ready: 'green',
  reserved: 'neutral',
  waiting: 'gold',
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
  line.kind === 'loan' ? LOAN_PRICE : euroOf(line.unitPriceCents);
