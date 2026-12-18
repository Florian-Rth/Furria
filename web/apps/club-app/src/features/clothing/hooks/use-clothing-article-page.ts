import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import type { Picture } from '@/lib/api/schemas';
import { formatEuroCents } from '@/lib/money';
import { parsePositiveId } from '@/lib/positive-id';
import { useClothingArticleQuery } from '../api';
import { chosenColourOf, chosenVariantOf, coloursOf, sizesOf } from '../article-view';
import type { CartItem } from '../cart-schemas';
import {
  ADD_TO_CART_LABEL,
  addNoticeOf,
  BACK_LABEL,
  batchFactOf,
  FRONT_LABEL,
  LOAN_PRICE,
  PICK_SIZE_CONTEXT,
} from '../clothing-copy';
import type { ClothingAvailability } from '../clothing-enums';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import {
  CLOTHING_CART_PATH,
  CLOTHING_FREE_DESIGN_PATH,
  CLOTHING_TEMPLATE_PATH,
} from '../clothing-paths';
import type { ClothingShopArticle, ClothingShopVariant } from '../schemas';
import { isTemplateOffered } from '../template-design';
import { useClothingCart } from './use-clothing-cart';

const FALLBACK_COLOUR = '#9AA0A8';

const SIDE_CHOICES: readonly KkChoiceChip[] = [
  { id: 'front', label: FRONT_LABEL },
  { id: 'back', label: BACK_LABEL },
];

export interface ClothingArticlePage {
  load: ClothingLoad;
  article: ClothingShopArticle | null;
  swatches: readonly KkSwatch[];
  colourName: string | null;
  pickColour: (colourName: string) => void;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickSize: (size: string) => void;
  sideChoices: readonly KkChoiceChip[];
  side: KkGarmentSide;
  pickSide: (side: string) => void;
  packColourHex: string;
  photo: Picture | null;
  price: string;
  availability: ClothingAvailability | null;
  batchFact: string | null;
  personalise: (() => void) | null;
  designFreely: (() => void) | null;
  action: KkScreenActionBar;
}

const cartItemOf = (article: ClothingShopArticle, variant: ClothingShopVariant): CartItem => ({
  clothingVariantId: variant.clothingVariantId,
  clothingArticleId: article.clothingArticleId,
  articleName: article.name,
  kind: article.kind,
  silhouette: article.silhouette,
  colourName: variant.colourName,
  colourHex: variant.colourHex,
  size: variant.size,
  unitPriceCents: variant.priceCents,
});

const priceOf = (
  article: ClothingShopArticle | null,
  variant: ClothingShopVariant | null,
): string => {
  if (article?.kind === 'loan') {
    return LOAN_PRICE;
  }

  return formatEuroCents(variant?.priceCents ?? article?.basePriceCents ?? 0);
};

export const useClothingArticlePage = (rawArticleId: string): ClothingArticlePage => {
  const articleId = parsePositiveId(rawArticleId);
  const query = useClothingArticleQuery(articleId);
  const cart = useClothingCart();
  const raiseNotice = useKkNotice();
  const navigate = useNavigate();
  const [pickedColour, setPickedColour] = useState<string | null>(null);
  const [pickedSize, setPickedSize] = useState<string | null>(null);
  const [side, setSide] = useState<KkGarmentSide>('front');

  const article = query.data ?? null;
  const variants = article?.variants ?? [];
  const colours = coloursOf(variants);
  const colourName = chosenColourOf(colours, pickedColour);
  const colourVariants = sizesOf(variants, colourName);
  const variant = chosenVariantOf(colourVariants, pickedSize);
  const packColourHex =
    colours.find((colour) => colour.colourName === colourName)?.colourHex ?? FALLBACK_COLOUR;
  const photo = side === 'front' ? (article?.frontPhoto ?? null) : (article?.backPhoto ?? null);
  const price = priceOf(article, variant);

  const toCart = (): void => {
    void navigate({ to: CLOTHING_CART_PATH });
  };

  const addToCart = (): void => {
    if (article === null || variant === null) {
      return;
    }
    const outcome = cart.add(cartItemOf(article, variant), 1);
    raiseNotice(addNoticeOf(outcome, toCart));
  };

  const pickSide = (next: string): void => {
    setSide(next === 'back' ? 'back' : 'front');
  };

  const personalise = (): void => {
    if (article === null) {
      return;
    }
    void navigate({
      to: CLOTHING_TEMPLATE_PATH,
      params: { articleId: String(article.clothingArticleId) },
      search: variant === null ? {} : { variant: variant.clothingVariantId },
    });
  };

  const designFreely = (): void => {
    if (article === null) {
      return;
    }
    void navigate({
      to: CLOTHING_FREE_DESIGN_PATH,
      params: { articleId: String(article.clothingArticleId) },
      search: variant === null ? {} : { variant: variant.clothingVariantId },
    });
  };

  const isPersonalisationOffered = article?.kind === 'sale' && article.isPersonalisationOffered;
  const isPersonalisable =
    isPersonalisationOffered &&
    article.templates.some((template) => isTemplateOffered(template, article.printAreas));
  const isFreelyDesignable = isPersonalisationOffered && article.printAreas.length > 0;

  const action: KkScreenActionBar = {
    context: variant === null ? PICK_SIZE_CONTEXT : price,
    primary: {
      label: ADD_TO_CART_LABEL,
      icon: 'shoppingBag',
      onSelect: addToCart,
      disabled: variant === null || !cart.ready,
    },
  };

  return {
    load: articleId === null ? missingLoadOf(query) : clothingLoadOf(query),
    article,
    swatches: colours.map((colour) => ({
      id: colour.colourName,
      label: colour.colourName,
      colour: colour.colourHex,
    })),
    colourName,
    pickColour: setPickedColour,
    sizes: colourVariants.map((entry) => ({
      id: entry.size,
      label: entry.size,
      muted: entry.availability === 'notInStock',
    })),
    size: variant?.size ?? null,
    pickSize: setPickedSize,
    sideChoices: SIDE_CHOICES,
    side,
    pickSide,
    packColourHex,
    photo,
    price,
    availability: variant?.availability ?? null,
    batchFact: batchFactOf(article?.batch ?? null),
    personalise: isPersonalisable ? personalise : null,
    designFreely: isFreelyDesignable ? designFreely : null,
    action,
  };
};
