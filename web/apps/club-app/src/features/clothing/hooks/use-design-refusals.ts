import { refusalOf } from '@furria/api-client';
import { useState } from 'react';
import type { Cart } from '../cart';
import { lineKeyOf } from '../cart';
import { MAX_PARALLEL_QUOTES, quoteCartLine } from '../cart-line-quote';
import type { CartLine } from '../cart-schemas';
import { isDesignRefusal, settleAtMost } from '../design-refusal';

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
    await quoteCartLine({ ...line, design });
    return 'fits';
  } catch (error) {
    return error instanceof Error && isDesignRefusal(refusalOf(error)?.fields ?? [])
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
    if (!isDesignRefusal(fields)) {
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
