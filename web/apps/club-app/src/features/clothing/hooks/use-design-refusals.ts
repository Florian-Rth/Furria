import { apiStatusOf, refusalOf } from '@furria/api-client';
import { useState } from 'react';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { Cart } from '../cart';
import { lineKeyOf } from '../cart';
import type { CartLine } from '../cart-schemas';
import { requestClothingDesignQuote } from '../requests';

const PRICE_CHANGED_FIELD = 'printPriceChanged';
const DESIGN_REFUSAL_STATUSES: readonly number[] = [400, 404, 409, 422];
const NO_REFUSALS: ReadonlySet<string> = new Set();

export interface DesignRefusals {
  refusedLineKeys: ReadonlySet<string>;
  check: (error: Error, ordered: Cart) => void;
}

const isDesignRefusal = (error: Error): boolean =>
  DESIGN_REFUSAL_STATUSES.includes(apiStatusOf(error) ?? 0);

const isPriceChanged = (error: Error): boolean =>
  refusalOf(error)?.fields.some((failure) => failure.field === PRICE_CHANGED_FIELD) ?? false;

const refusedKeyOf = async (line: CartLine): Promise<string | null> => {
  const { design } = line;
  if (design === undefined) {
    return null;
  }

  try {
    await withFreshAccessToken((accessToken) =>
      requestClothingDesignQuote(
        { clothingArticleId: line.clothingArticleId, design: design.data },
        accessToken,
      ),
    );
    return null;
  } catch (error) {
    return error instanceof Error && isDesignRefusal(error) ? lineKeyOf(line) : null;
  }
};

export const useDesignRefusals = (): DesignRefusals => {
  const [refusedLineKeys, setRefusedLineKeys] = useState<ReadonlySet<string>>(NO_REFUSALS);

  const check = (error: Error, ordered: Cart): void => {
    if (!isDesignRefusal(error) || isPriceChanged(error)) {
      return;
    }
    void Promise.all(ordered.map(refusedKeyOf)).then((keys) => {
      const refused = keys.filter((key): key is string => key !== null);
      if (refused.length > 0) {
        setRefusedLineKeys((current) => new Set([...current, ...refused]));
      }
    });
  };

  return { refusedLineKeys, check };
};
