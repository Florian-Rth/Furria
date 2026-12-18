import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { CartLine } from './cart-schemas';
import type { ClothingDesignQuote } from './design-schemas';
import { requestClothingDesignQuote } from './requests';

export const MAX_PARALLEL_QUOTES = 3;

export const quoteCartLine = (
  line: CartLine & { design: NonNullable<CartLine['design']> },
): Promise<ClothingDesignQuote> =>
  withFreshAccessToken((accessToken) =>
    requestClothingDesignQuote(
      { clothingArticleId: line.clothingArticleId, design: line.design.data },
      accessToken,
    ),
  );
