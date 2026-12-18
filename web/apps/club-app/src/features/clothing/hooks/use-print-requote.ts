import { refusalOf } from '@furria/api-client';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { Cart } from '../cart';
import { lineKeyOf } from '../cart';
import { MAX_PARALLEL_QUOTES, quoteCartLine } from '../cart-line-quote';
import { isDesignRefusal, isPriceChangedRefusal, settleAtMost } from '../design-refusal';
import { REPRICED_NOTICE, REQUOTE_FAILED_NOTICE } from '../template-copy';

type PrintPrice = readonly [string, number];

const quotedPriceOf = async (line: Cart[number]): Promise<PrintPrice | null> => {
  if (line.design === undefined) {
    return null;
  }
  const { design } = line;
  const quote = await quoteCartLine({ ...line, design });

  return quote.printPriceCents === design.printPriceCents
    ? null
    : [lineKeyOf(line), quote.printPriceCents];
};

export const usePrintRequote = (
  reprice: (printPrices: ReadonlyMap<string, number>) => void,
  markRefused: (lineKey: string) => void,
): ((error: Error, ordered: Cart) => void) => {
  const raiseNotice = useKkNotice();

  return (error, ordered) => {
    if (!isPriceChangedRefusal(refusalOf(error)?.fields ?? [])) {
      return;
    }
    const designed = ordered.filter((line) => line.design !== undefined);
    const changed: PrintPrice[] = [];
    const failed: string[] = [];
    const requote = async (line: Cart[number]): Promise<void> => {
      try {
        const price = await quotedPriceOf(line);
        if (price !== null) {
          changed.push(price);
        }
      } catch (failure) {
        if (failure instanceof Error && isDesignRefusal(refusalOf(failure)?.fields ?? [])) {
          markRefused(lineKeyOf(line));
          return;
        }
        failed.push(lineKeyOf(line));
      }
    };
    void settleAtMost(designed, MAX_PARALLEL_QUOTES, requote).then(() => {
      if (changed.length > 0) {
        reprice(new Map(changed));
      }
      if (failed.length > 0) {
        raiseNotice({ tone: 'error', message: REQUOTE_FAILED_NOTICE });
        return;
      }
      if (changed.length > 0) {
        raiseNotice({ tone: 'info', message: REPRICED_NOTICE });
      }
    });
  };
};
