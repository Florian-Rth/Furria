import { describe, expect, it } from 'vitest';
import type { Cart } from './cart';
import {
  addToCart,
  cartTotals,
  maxQuantityOf,
  orderLinesOf,
  orderRequestFor,
  parseStoredCart,
  paymentOf,
  replaceLine,
  repricePrints,
  setLineQuantity,
} from './cart';
import type { CartItem, CartLine } from './cart-schemas';

const sale = (clothingVariantId: number, unitPriceCents = 3900): CartItem => ({
  clothingVariantId,
  clothingArticleId: 1,
  articleName: 'Vereinshoodie',
  kind: 'sale',
  silhouette: 'hoodie',
  colourName: 'Schwarz',
  colourHex: '#1E2024',
  size: 'M',
  unitPriceCents,
});

const loan = (clothingVariantId: number, clothingArticleId = 7): CartItem => ({
  clothingVariantId,
  clothingArticleId,
  articleName: 'Gardejacke',
  kind: 'loan',
  silhouette: 'uniformJacket',
  colourName: 'Rot',
  colourHex: '#E11D2A',
  size: 'L',
  unitPriceCents: 0,
});

const designed = (
  clothingVariantId: number,
  designKey: string,
  printPriceCents: number,
): CartItem => ({
  ...sale(clothingVariantId),
  design: {
    designKey,
    data: { printTemplateId: 2, areas: [] },
    printPriceCents,
    templateName: 'Name + Nummer',
    texts: ['LENA', '11'],
  },
});

const line = (item: CartItem, quantity: number): CartLine => ({ ...item, quantity });

const quantities = (cart: Cart): [number, number][] =>
  cart.map((entry) => [entry.clothingVariantId, entry.quantity]);

describe('addToCart', () => {
  it.each([
    { name: 'adds a new variant', cart: [], quantity: 2, outcome: 'added', after: [[10, 2]] },
    {
      name: 'merges the same variant',
      cart: [line(sale(10), 3)],
      quantity: 2,
      outcome: 'merged',
      after: [[10, 5]],
    },
    {
      name: 'caps a line at 20',
      cart: [line(sale(10), 18)],
      quantity: 5,
      outcome: 'capped',
      after: [[10, 20]],
    },
    {
      name: 'refuses a line already at 20',
      cart: [line(sale(10), 20)],
      quantity: 1,
      outcome: 'full',
      after: [[10, 20]],
    },
    {
      name: 'caps the order at 50 units',
      cart: [line(sale(11), 20), line(sale(12), 20), line(sale(13), 8)],
      quantity: 5,
      outcome: 'capped',
      after: [
        [11, 20],
        [12, 20],
        [13, 8],
        [10, 2],
      ],
    },
    {
      name: 'adds one unit for a quantity that is not a number',
      cart: [],
      quantity: Number.NaN,
      outcome: 'added',
      after: [[10, 1]],
    },
    {
      name: 'refuses a new variant when the order holds 50 units',
      cart: [line(sale(11), 20), line(sale(12), 20), line(sale(13), 10)],
      quantity: 1,
      outcome: 'full',
      after: [
        [11, 20],
        [12, 20],
        [13, 10],
      ],
    },
  ])('$name', ({ cart, quantity, outcome, after }) => {
    const change = addToCart(cart, sale(10), quantity);

    expect(change.outcome).toBe(outcome);
    expect(quantities(change.cart)).toEqual(after);
  });

  it.each([
    { name: 'adds a loan once', cart: [], variant: 30, outcome: 'added', after: [[30, 1]] },
    {
      name: 'keeps a loan already in the cart',
      cart: [line(loan(30), 1)],
      variant: 30,
      outcome: 'unchanged',
      after: [[30, 1]],
    },
    {
      name: 'swaps the variant of a loan article',
      cart: [line(sale(10), 2), line(loan(30), 1)],
      variant: 31,
      outcome: 'replaced',
      after: [
        [10, 2],
        [31, 1],
      ],
    },
  ])('$name', ({ cart, variant, outcome, after }) => {
    const change = addToCart(cart, loan(variant), 4);

    expect(change.outcome).toBe(outcome);
    expect(quantities(change.cart)).toEqual(after);
  });

  it('keeps loans of different articles apart', () => {
    const change = addToCart([line(loan(30, 7), 1)], loan(40, 8), 1);

    expect(quantities(change.cart)).toEqual([
      [30, 1],
      [40, 1],
    ]);
  });
});

describe('setLineQuantity', () => {
  it.each([
    { name: 'sets a quantity in bounds', quantity: 4, after: 4 },
    { name: 'never drops below 1', quantity: 0, after: 1 },
    { name: 'never exceeds 20', quantity: 30, after: 20 },
    { name: 'falls back to 1 for a quantity that is not a number', quantity: Number.NaN, after: 1 },
  ])('$name', ({ quantity, after }) => {
    const cart = setLineQuantity([line(sale(10), 2)], 'variant:10', quantity);

    expect(cart[0]?.quantity).toBe(after);
  });

  it('never lets the order exceed 50 units', () => {
    const cart = setLineQuantity(
      [line(sale(10), 2), line(sale(11), 20), line(sale(12), 20)],
      'variant:10',
      15,
    );

    expect(cart[0]?.quantity).toBe(10);
  });

  it('keeps a loan at 1', () => {
    const cart = setLineQuantity([line(loan(30), 1)], 'variant:30', 3);

    expect(cart[0]?.quantity).toBe(1);
  });
});

describe('maxQuantityOf', () => {
  it.each([
    { name: 'a sale line may grow to 20', cart: [line(sale(10), 2)], max: 20 },
    {
      name: 'a sale line may grow into the room left in the order',
      cart: [line(sale(10), 2), line(sale(11), 20), line(sale(12), 20)],
      max: 10,
    },
    { name: 'a loan line stays at 1', cart: [line(loan(30), 1)], max: 1 },
  ])('$name', ({ cart, max }) => {
    const [first] = cart;

    expect(first === undefined ? null : maxQuantityOf(cart, first)).toBe(max);
  });
});

describe('cartTotals', () => {
  it('counts units and sums prices in cents, loans free', () => {
    const totals = cartTotals([
      line(sale(10, 3900), 2),
      line(sale(11, 1950), 1),
      line(loan(30), 1),
    ]);

    expect(totals).toEqual({ units: 4, totalCents: 9750 });
  });
});

describe('paymentOf', () => {
  it.each([
    { totalCents: 1950, payment: 'cashOnPickup' },
    { totalCents: 0, payment: 'handOutOnPickup' },
  ])('$totalCents cents → $payment', ({ totalCents, payment }) => {
    expect(paymentOf(totalCents)).toBe(payment);
  });
});

describe('orderLinesOf', () => {
  it('sends one line per variant with its quantity', () => {
    expect(orderLinesOf([line(sale(10), 3), line(loan(30), 1)])).toEqual([
      { clothingVariantId: 10, quantity: 3, design: null },
      { clothingVariantId: 30, quantity: 1, design: null },
    ]);
  });
});

describe('parseStoredCart', () => {
  it.each([
    { name: 'nothing stored', raw: null, after: [] },
    { name: 'broken JSON', raw: '{lines', after: [] },
    { name: 'wrong shape', raw: '{"lines":3}', after: [] },
    {
      name: 'drops broken lines and keeps the rest',
      raw: JSON.stringify({ lines: [{ clothingVariantId: 'x' }, line(sale(10), 2)] }),
      after: [[10, 2]],
    },
    {
      name: 'merges duplicate variants within bounds',
      raw: JSON.stringify({ lines: [line(sale(10), 15), line(sale(10), 15)] }),
      after: [[10, 20]],
    },
    {
      name: 'drops lines without units',
      raw: JSON.stringify({ lines: [line(sale(10), 0), line(sale(11), -2)] }),
      after: [],
    },
    {
      name: 'stores a loan as one piece',
      raw: JSON.stringify({ lines: [line(loan(30), 4)] }),
      after: [[30, 1]],
    },
  ])('$name', ({ raw, after }) => {
    expect(quantities(parseStoredCart(raw))).toEqual(after);
  });
});

describe('orderRequestFor', () => {
  const cart: Cart = [line(sale(10), 2)];
  const sameSignature = JSON.stringify({ lines: cart });

  it.each([
    { name: 'starts a key when none is kept', stored: null, requestKey: 'fresh' },
    {
      name: 'keeps the key while the cart is unchanged',
      stored: { signature: sameSignature, requestKey: 'kept' },
      requestKey: 'kept',
    },
    {
      name: 'starts a key once the cart changed',
      stored: { signature: JSON.stringify({ lines: [] }), requestKey: 'kept' },
      requestKey: 'fresh',
    },
  ])('$name', ({ stored, requestKey }) => {
    expect(orderRequestFor(stored, cart, 'fresh').requestKey).toBe(requestKey);
  });
});

describe('designed lines', () => {
  it('keeps each design of the same variant on its own line', () => {
    const first = addToCart([line(sale(10), 1)], designed(10, 'a', 1200), 1).cart;
    const second = addToCart(first, designed(10, 'b', 800), 2);

    expect(second.outcome).toBe('added');
    expect(quantities(second.cart)).toEqual([
      [10, 1],
      [10, 1],
      [10, 2],
    ]);
  });

  it('adds the print price to every piece', () => {
    expect(cartTotals([line(designed(10, 'a', 1200), 2), line(sale(11, 1950), 1)])).toEqual({
      units: 3,
      totalCents: 2 * (3900 + 1200) + 1950,
    });
  });

  it('sends the quoted print price with the design', () => {
    expect(orderLinesOf([line(designed(10, 'a', 1200), 2)])).toEqual([
      {
        clothingVariantId: 10,
        quantity: 2,
        design: { printTemplateId: 2, areas: [], expectedPrintPriceCents: 1200 },
      },
    ]);
  });

  it('changes only the quantity of the addressed design', () => {
    const cart = setLineQuantity(
      [line(designed(10, 'a', 1200), 1), line(designed(10, 'b', 800), 1)],
      'design:b',
      3,
    );

    expect(quantities(cart)).toEqual([
      [10, 1],
      [10, 3],
    ]);
  });

  it('reprices only designs with a new quote', () => {
    const cart = repricePrints(
      [line(designed(10, 'a', 1200), 1), line(designed(10, 'b', 800), 1), line(sale(11), 1)],
      new Map([['design:b', 950]]),
    );

    expect(cart.map((entry) => entry.design?.printPriceCents ?? null)).toEqual([1200, 950, null]);
  });
});

describe('replaceLine', () => {
  it('puts the new design in the old line place with its quantity', () => {
    const cart = [line(sale(10), 1), line(designed(10, 'old', 900), 3), line(sale(11), 2)];

    const change = replaceLine(cart, 'design:old', designed(12, 'new', 1100));

    expect(change.outcome).toBe('replaced');
    expect(
      change.cart.map((entry) => [
        entry.clothingVariantId,
        entry.quantity,
        entry.design?.designKey,
      ]),
    ).toEqual([
      [10, 1, undefined],
      [12, 3, 'new'],
      [11, 2, undefined],
    ]);
  });

  it('adds the design as one piece when the old line is gone', () => {
    const change = replaceLine([line(sale(10), 1)], 'design:old', designed(12, 'new', 1100));

    expect(change.outcome).toBe('added');
    expect(quantities(change.cart)).toEqual([
      [10, 1],
      [12, 1],
    ]);
  });
});
