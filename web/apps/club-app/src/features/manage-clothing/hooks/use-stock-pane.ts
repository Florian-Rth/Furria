import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useState } from 'react';
import { useClothingArticleStockQuery, useClothingStockBooking } from '../api';
import { STOCK_ACTION_LABELS } from '../clothing-hub-copy';
import { STOCK_COUNTED_MAX, STOCK_QUANTITY_MAX } from '../limits';
import type { ClothingStockAction } from '../requests';
import type { ClothingArticleStock, ClothingVariantStock } from '../schemas';

const ACTIONS: readonly ClothingStockAction[] = ['receipt', 'count', 'writeOff'];
const COUNT_PATTERN = /^\d{1,5}$/;

const ACTION_CHOICES: readonly KkChoiceChip[] = ACTIONS.map((action) => ({
  id: action,
  label: STOCK_ACTION_LABELS[action],
}));

export interface StockPane {
  stock: ClothingArticleStock | undefined;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  selected: ClothingVariantStock | null;
  select: (clothingVariantId: number) => void;
  actionChoices: readonly KkChoiceChip[];
  action: ClothingStockAction;
  chooseAction: (id: string) => void;
  quantityText: string;
  setQuantityText: (text: string) => void;
  quantity: number | null;
  maximum: number;
  minimum: number;
  canBook: boolean;
  booking: boolean;
  book: () => void;
}

const actionOf = (id: string): ClothingStockAction | undefined =>
  ACTIONS.find((action) => action === id);

const boundsOf = (
  action: ClothingStockAction,
  variant: ClothingVariantStock | null,
): { minimum: number; maximum: number } => {
  switch (action) {
    case 'receipt':
      return { minimum: 1, maximum: STOCK_QUANTITY_MAX };
    case 'count':
      return { minimum: variant?.reserved ?? 0, maximum: STOCK_COUNTED_MAX };
    case 'writeOff':
      return { minimum: 1, maximum: Math.min(STOCK_QUANTITY_MAX, Math.max(variant?.free ?? 0, 0)) };
  }
};

const prefillOf = (action: ClothingStockAction, variant: ClothingVariantStock | null): string =>
  action === 'count' && variant !== null ? String(Math.max(variant.onHand, 0)) : '';

export const useStockPane = (clothingArticleId: number): StockPane => {
  const query = useClothingArticleStockQuery(clothingArticleId);
  const booking = useClothingStockBooking();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [action, setAction] = useState<ClothingStockAction>('receipt');
  const [quantityText, setQuantityText] = useState('');
  const selected =
    query.data?.variants.find((variant) => variant.clothingVariantId === selectedId) ?? null;
  const parsed = COUNT_PATTERN.test(quantityText.trim()) ? Number(quantityText.trim()) : null;
  const { minimum, maximum } = boundsOf(action, selected);
  const quantity = parsed !== null && parsed >= minimum && parsed <= maximum ? parsed : null;

  return {
    stock: query.data,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    selected,
    select: (clothingVariantId) => {
      setSelectedId(clothingVariantId);
      setQuantityText(
        prefillOf(
          action,
          query.data?.variants.find((variant) => variant.clothingVariantId === clothingVariantId) ??
            null,
        ),
      );
    },
    actionChoices: ACTION_CHOICES,
    action,
    chooseAction: (id) => {
      const next = actionOf(id);
      if (next !== undefined) {
        setAction(next);
        setQuantityText(prefillOf(next, selected));
      }
    },
    quantityText,
    setQuantityText,
    quantity,
    maximum,
    minimum,
    canBook: selected !== null && quantity !== null && !booking.isPending,
    booking: booking.isPending,
    book: () => {
      if (selected === null || quantity === null) {
        return;
      }
      booking.mutate(
        { clothingVariantId: selected.clothingVariantId, action, quantity },
        {
          onSuccess: () => {
            setQuantityText('');
          },
        },
      );
    },
  };
};
