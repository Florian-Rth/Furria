import { refusalMessageOf, refusalOf } from '@furria/api-client';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { formatEuroCents } from '@/lib/money';
import { useClothingDesignQuoteQuery } from '../api';
import { lineKeyOf } from '../cart';
import type { CartLine } from '../cart-schemas';
import { ADD_TO_CART_LABEL, addNoticeOf } from '../clothing-copy';
import { CLOTHING_CART_PATH } from '../clothing-paths';
import { designCartItemOf } from '../design-garment';
import type { ClothingDesignData } from '../design-schemas';
import { newRequestKey } from '../request-key';
import type { ClothingShopArticle, ClothingShopVariant } from '../schemas';
import {
  PICK_SIZE_CONTEXT,
  printContext,
  QUOTE_FAILED_CONTEXT,
  QUOTING_CONTEXT,
} from '../template-copy';
import type { ClothingCart } from './use-clothing-cart';
import { useSettledDesign } from './use-settled-design';
import { sameShape, useSteadyValue } from './use-steady-value';

const QUOTE_DELAY_MS = 400;
const DESIGN_DEPTH = 6;

const sameDesign = (held: ClothingDesignData | null, next: ClothingDesignData | null): boolean =>
  held === null || next === null ? held === next : sameShape(held, next, DESIGN_DEPTH);

export interface DesignCheckoutInput {
  article: ClothingShopArticle | null;
  variant: ClothingShopVariant | null;
  design: ClothingDesignData | null;
  blockedContext: string | null;
  templateName: string | null;
  texts: () => string[];
  redoLine: CartLine | null;
  cart: ClothingCart;
}

export interface DesignCheckout {
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
  retryQuote: () => void;
  action: KkScreenActionBar;
}

export const useDesignCheckout = (input: DesignCheckoutInput): DesignCheckout => {
  const { article, variant, design, cart, redoLine } = input;
  const raiseNotice = useKkNotice();
  const navigate = useNavigate();
  const steadyDesign = useSteadyValue(design, sameDesign);
  const settled = useSettledDesign(steadyDesign, QUOTE_DELAY_MS);
  const quote = useClothingDesignQuoteQuery(article?.clothingArticleId ?? 0, settled.key);
  const quoteIsCurrent =
    steadyDesign !== null &&
    settled.design === steadyDesign &&
    quote.data !== undefined &&
    !quote.isPlaceholderData &&
    !quote.isFetching;
  const printPriceCents = quoteIsCurrent ? (quote.data?.printPriceCents ?? null) : null;
  const quoteRefusal = design === null ? null : refusalMessageOf(quote.error);
  const quoteFailed = design !== null && quote.isError && refusalOf(quote.error) === null;

  const toCart = (): void => {
    void navigate({ to: CLOTHING_CART_PATH });
  };

  const addToCart = (): void => {
    if (article === null || variant === null || design === null || printPriceCents === null) {
      return;
    }
    const item = {
      ...designCartItemOf(article, variant),
      design: {
        designKey: newRequestKey(),
        data: design,
        printPriceCents,
        templateName: input.templateName,
        texts: input.texts(),
      },
    };
    const outcome = redoLine === null ? cart.add(item, 1) : cart.replace(lineKeyOf(redoLine), item);
    raiseNotice(addNoticeOf(outcome, toCart));
    if (outcome !== 'unsaved' && outcome !== 'full') {
      toCart();
    }
  };

  const contextOf = (): string => {
    if (variant === null) {
      return PICK_SIZE_CONTEXT;
    }
    if (input.blockedContext !== null) {
      return input.blockedContext;
    }
    if (quoteRefusal !== null || quote.isError) {
      return QUOTE_FAILED_CONTEXT;
    }

    return printPriceCents === null
      ? QUOTING_CONTEXT
      : printContext(
          formatEuroCents(printPriceCents),
          formatEuroCents(variant.priceCents + printPriceCents),
        );
  };

  return {
    quoteRefusal,
    quoteFailed,
    quoteRetrying: quote.isFetching,
    retryQuote: () => {
      void quote.refetch();
    },
    action: {
      context: contextOf(),
      primary: {
        label: ADD_TO_CART_LABEL,
        icon: 'shoppingBag',
        onSelect: addToCart,
        disabled: !cart.ready || variant === null || printPriceCents === null,
      },
    },
  };
};
