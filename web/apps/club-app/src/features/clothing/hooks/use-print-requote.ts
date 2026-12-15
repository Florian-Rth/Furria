import { refusalOf } from '@furria/api-client';
import { useKkNotice } from '@furria/ui/KkNotice';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { Cart } from '../cart';
import { lineKeyOf } from '../cart';
import { requestClothingDesignQuote } from '../requests';
import { REPRICED_NOTICE, REQUOTE_FAILED_NOTICE } from '../template-copy';

const PRICE_CHANGED_FIELD = 'printPriceChanged';

type PrintPrice = readonly [string, number];

const quotedPriceOf = async (line: Cart[number]): Promise<PrintPrice | null> => {
  if (line.design === undefined) {
    return null;
  }
  const { design } = line;
  const quote = await withFreshAccessToken((accessToken) =>
    requestClothingDesignQuote(
      { clothingArticleId: line.clothingArticleId, design: design.data },
      accessToken,
    ),
  );

  return quote.printPriceCents === design.printPriceCents
    ? null
    : [lineKeyOf(line), quote.printPriceCents];
};

export const usePrintRequote = (
  reprice: (printPrices: ReadonlyMap<string, number>) => void,
): ((error: Error, ordered: Cart) => void) => {
  const raiseNotice = useKkNotice();

  return (error, ordered) => {
    const isPriceChanged =
      refusalOf(error)?.fields.some((failure) => failure.field === PRICE_CHANGED_FIELD) ?? false;
    if (!isPriceChanged) {
      return;
    }
    void Promise.allSettled(ordered.map(quotedPriceOf)).then((outcomes) => {
      const changed = outcomes.flatMap((outcome) =>
        outcome.status === 'fulfilled' && outcome.value !== null ? [outcome.value] : [],
      );
      if (changed.length > 0) {
        reprice(new Map(changed));
      }
      if (outcomes.some((outcome) => outcome.status === 'rejected')) {
        raiseNotice({ tone: 'error', message: REQUOTE_FAILED_NOTICE });
        return;
      }
      if (changed.length > 0) {
        raiseNotice({ tone: 'info', message: REPRICED_NOTICE });
      }
    });
  };
};
