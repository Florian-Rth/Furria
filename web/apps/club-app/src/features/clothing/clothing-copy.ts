import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { CartPayment, CartSaveOutcome } from './cart';
import { MAX_LINE_QUANTITY, MAX_ORDER_UNITS } from './cart';
import type { ClothingCategory, ClothingOrderStatus } from './clothing-enums';
import type { ClothingLineWord } from './order-view';
import type { ClothingShopBatch } from './schemas';

export const ALL_FILTER_LABEL = 'Alle';
export const SHOP_FILTER_LABEL = 'Auswahl';
export const LOAN_TAG = 'Leihgabe';
export const CART_ACTION_LABEL = 'Warenkorb';
export const ACCOUNT_ACTION_LABEL = 'Mein Konto';
export const SHOP_EMPTY_TITLE = 'Noch keine Klamotten';
export const SHOP_EMPTY_TEXT = 'Sobald es Artikel gibt, stehen sie hier.';
export const SHOP_NO_MATCH_TITLE = 'Nichts in dieser Auswahl';
export const SHOP_NO_MATCH_TEXT = 'Wähle oben eine andere Auswahl.';
export const LOAD_FAILED_TITLE = 'Konnte nicht geladen werden';
export const LOAD_FAILED_TEXT = 'Prüfe deine Verbindung und versuche es erneut.';
export const RETRY_LABEL = 'Erneut versuchen';
export const NOT_FOUND_TITLE = 'Nicht gefunden';
export const ARTICLE_NOT_FOUND_TEXT = 'Diesen Artikel gibt es nicht mehr.';
export const ORDER_NOT_FOUND_TEXT = 'Diese Bestellung gibt es nicht.';

export const CATEGORY_LABELS: Record<ClothingCategory, string> = {
  tops: 'Oberteile',
  jackets: 'Jacken',
  headwear: 'Kopfbedeckung',
  accessories: 'Accessoires',
  uniform: 'Uniform',
};

export const forGroupLabel = (groupName: string): string => `Für ${groupName}`;

export const coloursLabel = (count: number): string =>
  count === 1 ? '1 Farbe' : `${count} Farben`;

export const COLOUR_LABEL = 'Farbe';
export const colourHeading = (colourName: string): string => `Farbe: ${colourName}`;
export const SIZE_LABEL = 'Größe';
export const SIZE_MUTED_LABEL = 'nicht vorrätig';
export const FRONT_LABEL = 'Vorne';
export const BACK_LABEL = 'Hinten';
export const SIDE_LABEL = 'Ansicht';
export const IN_STOCK_FACT = 'Vorrätig';
export const NOT_IN_STOCK_FACT = 'Nicht vorrätig – kann etwas dauern';
export const HOLDS_LOAN_FACT = 'Du hast schon eine';

const DEADLINE_DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const batchFactOf = (batch: ClothingShopBatch | null): string | null => {
  if (batch === null) {
    return null;
  }

  const deadline = `Bestellschluss ${DEADLINE_DAY_FORMAT.format(new Date(batch.orderDeadline))}`;

  return batch.expectedDeliveryText === null
    ? deadline
    : `${deadline} · Lieferung ca. ${batch.expectedDeliveryText}`;
};
export const ADD_TO_CART_LABEL = 'In den Warenkorb';
export const PICK_SIZE_CONTEXT = 'Größe wählen';

const TO_CART_ACTION = 'Zum Warenkorb';

const LIMIT_MESSAGE = `Höchstens ${MAX_LINE_QUANTITY} Stück je Variante und ${MAX_ORDER_UNITS} je Bestellung`;

const ADD_MESSAGES: Record<CartSaveOutcome, string> = {
  added: 'Im Warenkorb',
  merged: 'Im Warenkorb',
  capped: LIMIT_MESSAGE,
  full: LIMIT_MESSAGE,
  unchanged: 'Schon im Warenkorb',
  replaced: 'Im Warenkorb getauscht',
  unsaved: 'Warenkorb konnte auf diesem Gerät nicht gespeichert werden',
};

const ADD_TONES: Record<CartSaveOutcome, KkNoticeRequest['tone']> = {
  added: 'success',
  merged: 'success',
  capped: 'info',
  full: 'info',
  unchanged: 'info',
  replaced: 'success',
  unsaved: 'error',
};

export const addNoticeOf = (outcome: CartSaveOutcome, toCart: () => void): KkNoticeRequest => ({
  tone: ADD_TONES[outcome],
  message: ADD_MESSAGES[outcome],
  actions: [{ id: 'cart', label: TO_CART_ACTION, onSelect: toCart }],
});

export const CART_EMPTY_TITLE = 'Dein Warenkorb ist leer';
export const CART_EMPTY_TEXT = 'Such dir im Shop etwas aus.';
export const TO_SHOP_LABEL = 'Zum Shop';
export const TOTAL_LABEL = 'Gesamt';
export const PAYMENT_LABEL = 'Zahlung';
export const PIECES_LABEL = 'Stück';
export const REMOVE_LABEL = 'Entfernen';
export const LESS_LABEL = 'Eins weniger';
export const MORE_LABEL = 'Eins mehr';
export const ORDER_LABEL = 'Bestellen';
export const LOAN_PRICE = 'Leihgabe';
export const UNAVAILABLE_TAG = 'Nicht mehr erhältlich';
export const REDESIGN_LABEL = 'Design neu anlegen';

export const PAYMENT_LABELS: Record<CartPayment, string> = {
  cashOnPickup: 'Bar bei Abholung',
  handOutOnPickup: 'Ausgabe bei Abholung',
};

export const piecesLabel = (units: number): string => (units === 1 ? '1 Stück' : `${units} Stück`);

export const cartActionLabel = (units: number): string =>
  units === 0 ? CART_ACTION_LABEL : `${CART_ACTION_LABEL}, ${piecesLabel(units)}`;

export const PLACED_TITLE = 'Danke für deine Bestellung';
export const placedOrderLine = (clothingOrderId: number): string =>
  `Bestellung #${clothingOrderId}`;
export const TO_ORDER_LABEL = 'Zur Bestellung';
export const KEEP_SHOPPING_LABEL = 'Weiter einkaufen';

export const ORDERS_SECTION_TITLE = 'Bestellungen';
export const LOANS_SECTION_TITLE = 'Meine Leihgaben';
export const NO_ORDERS_TEXT = 'Noch keine Bestellungen.';
export const NO_LOANS_TEXT = 'Keine Leihgaben.';

export const STATUS_LABELS: Record<ClothingOrderStatus, string> = {
  ordered: 'Bestellt',
  ready: 'Abholbereit',
  partlyReady: 'Teilweise abholbereit',
  partlyPickedUp: 'Teilweise abgeholt',
  pickedUp: 'Abgeholt',
  cancelled: 'Storniert',
};

export const STATUS_LABEL = 'Stand';
export const PAID_LABEL = 'Bezahlt';
export const OWED_LABEL = 'Offen';
export const PLACED_LABEL = 'Bestellt am';
export const CANCEL_LABEL = 'Stornieren';
export const CANCEL_ONE_LABEL = 'Eins stornieren';
export const CANCEL_CONFIRM_TITLE = 'Ein Stück stornieren?';
export const CANCEL_CONFIRM_TEXT = 'Das Stück wird aus deiner Bestellung genommen.';
export const ARTICLE_LABEL = 'Artikel';
export const VARIANT_LABEL = 'Variante';
export const CANCEL_CONFIRM_LABEL = 'Stornieren';
export const KEEP_LABEL = 'Behalten';
export const CANCELLED_NOTICE = 'Storniert';

const DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export const formatDay = (instant: string): string => DAY_FORMAT.format(new Date(instant));

export const orderHeading = (clothingOrderId: number): string => `Bestellung #${clothingOrderId}`;

export const loanSince = (sinceOn: string): string =>
  `seit ${DAY_FORMAT.format(new Date(`${sinceOn}T00:00:00`))}`;

export const variantLabel = (colourName: string, size: string): string => `${colourName} · ${size}`;

export const quantityTimes = (quantity: number): string => `${quantity}×`;

export const LINE_WORD_LABELS: Record<ClothingLineWord, string> = {
  ordered: 'Bestellt',
  waiting: 'Kann etwas dauern',
  ready: 'Abholbereit',
  pickedUp: 'Abgeholt',
  cancelled: 'Storniert',
};

export const orderMetaLine = (placedOn: string, units: number, total: string | null): string =>
  [placedOn, piecesLabel(units), ...(total === null ? [] : [total])].join(' · ');

export const owedLine = (owed: string): string => `${OWED_LABEL} ${owed}`;
