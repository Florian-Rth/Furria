import { apiStatusOf, refusalOf } from '@furria/api-client';
import { useState } from 'react';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { Cart } from '../cart';
import { lineKeyOf } from '../cart';
import type { CartLine } from '../cart-schemas';
import { isDesignRefusal, isPriceChangedRefusal, settleAtMost } from '../design-refusal';
import { requestClothingDesignQuote } from '../requests';

export const MAX_PARALLEL_QUOTES = 3;
const NO_REFUSALS: ReadonlySet<string> = new Set();

export interface DesignRefusals {
  refusedLineKeys: ReadonlySet<string>;
  check: (error: Error, ordered: Cart, cart: Cart) => void;
  mark: (lineKey: string) => void;
}

type QuoteVerdict = 'fits' | 'refused' | 'unknown';

const verdictOf = async (line: CartLine): Promise<QuoteVerdict> => {
  const { design } = line;
  if (design === undefined) {
    return 'unknown';
  }

  try {
    await withFreshAccessToken((accessToken) =>
      requestClothingDesignQuote(
        { clothingArticleId: line.clothingArticleId, design: design.data },
        accessToken,
      ),
    );
    return 'fits';
  } catch (error) {
    return error instanceof Error &&
      isDesignRefusal(apiStatusOf(error), refusalOf(error)?.fields ?? [])
      ? 'refused'
      : 'unknown';
  }
};

const markedWith = (
  current: ReadonlySet<string>,
  lineKey: string,
  verdict: QuoteVerdict,
): ReadonlySet<string> => {
  if (verdict === 'refused' && !current.has(lineKey)) {
    return new Set([...current, lineKey]);
  }
  if (verdict === 'fits' && current.has(lineKey)) {
    return new Set([...current].filter((key) => key !== lineKey));
  }

  return current;
};

export const useDesignRefusals = (): DesignRefusals => {
  const [refusedLineKeys, setRefusedLineKeys] = useState<ReadonlySet<string>>(NO_REFUSALS);

  const quote = async (line: CartLine): Promise<void> => {
    const verdict = await verdictOf(line);
    setRefusedLineKeys((current) => markedWith(current, lineKeyOf(line), verdict));
  };

  const check = (error: Error, ordered: Cart, cart: Cart): void => {
    const fields = refusalOf(error)?.fields ?? [];
    if (!isDesignRefusal(apiStatusOf(error), fields) || isPriceChangedRefusal(fields)) {
      return;
    }
    const marked = cart.filter((line) => refusedLineKeys.has(lineKeyOf(line)));
    const designed = [...ordered, ...marked].filter((line) => line.design !== undefined);
    void settleAtMost(designed, MAX_PARALLEL_QUOTES, quote);
  };

  const mark = (lineKey: string): void => {
    setRefusedLineKeys((current) => markedWith(current, lineKey, 'refused'));
  };

  return { refusedLineKeys, check, mark };
};
