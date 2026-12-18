import type { PersonClothingLoan } from './schemas';

export const toLoanTitle = (loan: PersonClothingLoan): string =>
  `${loan.articleName} · ${loan.colourName} · ${loan.size}`;
