import type { FC } from 'react';

interface LiveOrderRowFactProps {
  fact: string | null;
  meta: string;
}

export const LiveOrderRowFact: FC<LiveOrderRowFactProps> = ({ fact, meta }) => {
  const factPart = fact === null ? null : <span>{fact}</span>;

  return (
    <>
      {factPart}
      <span>{meta}</span>
    </>
  );
};
