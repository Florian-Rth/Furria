import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSelectOption } from '@furria/ui/KkSelectField';
import { useState } from 'react';
import { newRequestKey } from '@/features/clothing/request-key';
import type { PersonRef } from '@/lib/api/schemas';
import {
  useClothingArticleStockQuery,
  useClothingHandOut,
  useManagedClothingArticleQuery,
  useManagedClothingArticlesQuery,
} from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { articleOptionLabelOf, freeOf, variantChipLabelOf } from '../clothing-hub-copy';
import { HAND_OUT_PIECES_MAX } from '../limits';
import { centsOfEuroText, euroTextOf } from '../price-text';
import type {
  ClothingVariantStock,
  ManagedClothingArticle,
  ManagedClothingArticleSummary,
} from '../schemas';

export interface HandOutPiece {
  key: number;
  clothingVariantId: number;
  article: ManagedClothingArticle;
  colourName: string;
  colourHex: string;
  size: string;
  priceCents: number;
}

export interface HandOutPane {
  person: PersonRef | null;
  choosePerson: (person: PersonRef) => void;
  clearPerson: () => void;
  articleOptions: readonly KkSelectOption[];
  articleValue: string;
  chooseArticle: (value: string) => void;
  variantChoices: readonly KkChoiceChip[] | null;
  addVariant: (id: string) => void;
  pieces: readonly HandOutPiece[];
  removePiece: (key: number) => void;
  totalCents: number;
  takesCash: boolean;
  toggleCash: (on: boolean) => void;
  cashText: string;
  setCashText: (text: string) => void;
  cashInvalid: boolean;
  canSubmit: boolean;
  submitting: boolean;
  submit: () => void;
}

interface KeyedPayload {
  signature: string;
  requestKey: string;
}

const NO_ARTICLES: readonly ManagedClothingArticleSummary[] = [];

const byArchive = (
  first: ManagedClothingArticleSummary,
  second: ManagedClothingArticleSummary,
): number => Number(first.archivedAt !== null) - Number(second.archivedAt !== null);

const priceOf = (article: ManagedClothingArticle, surchargeCents: number): number =>
  article.kind === 'loan' ? 0 : article.basePriceCents + surchargeCents;

const freeLeftOf = (variant: ClothingVariantStock, pieces: readonly HandOutPiece[]): number =>
  variant.free -
  pieces.filter((piece) => piece.clothingVariantId === variant.clothingVariantId).length;

export const useHandOutPane = (): HandOutPane => {
  const hub = useClothingHubContext();
  const articlesQuery = useManagedClothingArticlesQuery(true);
  const handOut = useClothingHandOut();
  const [person, setPerson] = useState<PersonRef | null>(null);
  const [articleId, setArticleId] = useState<number | null>(null);
  const [pieces, setPieces] = useState<readonly HandOutPiece[]>([]);
  const [nextKey, setNextKey] = useState(1);
  const [takesCash, setTakesCash] = useState(false);
  const [cashEdit, setCashEdit] = useState<string | null>(null);
  const [keyed, setKeyed] = useState<KeyedPayload | null>(null);
  const articleQuery = useManagedClothingArticleQuery(articleId);
  const stockQuery = useClothingArticleStockQuery(articleId);
  const article = articleQuery.data ?? null;
  const articles = [...(articlesQuery.data?.articles ?? NO_ARTICLES)].sort(byArchive);
  const totalCents = pieces.reduce((sum, piece) => sum + piece.priceCents, 0);
  const cashText = cashEdit ?? euroTextOf(totalCents);
  const cashCents = centsOfEuroText(cashText);
  const cashActive = takesCash && totalCents > 0;
  const cashInvalid = cashActive && (cashCents === null || cashCents > totalCents);
  const full = pieces.length >= HAND_OUT_PIECES_MAX;

  const variantChoices =
    article === null || stockQuery.data === undefined
      ? null
      : stockQuery.data.variants.map((variant) => {
          const left = freeLeftOf(variant, pieces);
          return {
            id: String(variant.clothingVariantId),
            label: `${variantChipLabelOf(variant.colourName, variant.size, variant.isActive)} · ${freeOf(left)}`,
            disabled: full || left <= 0,
          };
        });

  const addVariant = (id: string): void => {
    const variant = stockQuery.data?.variants.find(
      (known) => String(known.clothingVariantId) === id,
    );
    const surcharge =
      article?.variants.find((known) => String(known.clothingVariantId) === id)?.surchargeCents ??
      0;

    if (variant === undefined || article === null || full || freeLeftOf(variant, pieces) <= 0) {
      return;
    }

    setPieces((current) => [
      ...current,
      {
        key: nextKey,
        clothingVariantId: variant.clothingVariantId,
        article,
        colourName: variant.colourName,
        colourHex: variant.colourHex,
        size: variant.size,
        priceCents: priceOf(article, surcharge),
      },
    ]);
    setNextKey((key) => key + 1);
  };

  return {
    person,
    choosePerson: setPerson,
    clearPerson: () => {
      setPerson(null);
    },
    articleOptions: articles.map((known) => ({
      value: String(known.clothingArticleId),
      label: articleOptionLabelOf(known.name, known.archivedAt !== null),
    })),
    articleValue: articleId === null ? '' : String(articleId),
    chooseArticle: (value) => {
      setArticleId(value === '' ? null : Number(value));
    },
    variantChoices,
    addVariant,
    pieces,
    removePiece: (key) => {
      setPieces((current) => current.filter((piece) => piece.key !== key));
    },
    totalCents,
    takesCash,
    toggleCash: (on) => {
      setTakesCash(on);
      setCashEdit(null);
    },
    cashText,
    setCashText: setCashEdit,
    cashInvalid,
    canSubmit: person !== null && pieces.length > 0 && !cashInvalid && !handOut.isPending,
    submitting: handOut.isPending,
    submit: () => {
      if (person === null || pieces.length === 0 || cashInvalid) {
        return;
      }
      const clothingVariantIds = pieces.map((piece) => piece.clothingVariantId);
      const paidCents = cashActive ? cashCents : null;
      const signature = JSON.stringify([person.personId, clothingVariantIds, paidCents]);
      const requestKey =
        keyed !== null && keyed.signature === signature ? keyed.requestKey : newRequestKey();
      setKeyed({ signature, requestKey });
      handOut.mutate(
        { personId: person.personId, clothingVariantIds, paidCents, requestKey },
        {
          onSuccess: (result) => {
            hub.openOrder(result.clothingOrderId);
          },
        },
      );
    },
  };
};
