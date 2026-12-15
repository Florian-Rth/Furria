import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { ClothingArticleKind, ClothingSilhouette } from '@/features/clothing/clothing-enums';
import { CLOTHING_HUB_PATH, CLOTHING_HUB_TITLE } from '@/features/session/app-sections';
import { formatEuroCents } from '@/lib/money';
import { ARTICLE_NAME_MAX, ARTICLE_PRICE_MAX_CENTS } from './limits';
import type { ClothingLoanEnding, ClothingStockAction } from './requests';
import type { ClothingAudience, ClothingOrderFilter, ClothingPerson } from './schemas';

export const HUB_PATH = CLOTHING_HUB_PATH;
export const HUB_TITLE = CLOTHING_HUB_TITLE;
export const HUB_ENTRY_LABEL = CLOTHING_HUB_TITLE;
export const HUB_ORIGIN: KkScreenOrigin = { label: 'Klamotten', to: '/clothing' };
export const CLOSE_LABEL = 'Schließen';
export const TABS_LABEL = 'Bereich';

export type ClothingHubTab = 'orders' | 'articles' | 'loans';

export const TAB_LABELS: Record<ClothingHubTab, string> = {
  orders: 'Bestellungen',
  articles: 'Artikel',
  loans: 'Leihgaben',
};

export const LOAD_FAILED = 'Konnte nicht geladen werden.';
export const NOT_FOUND = 'Gibt es nicht mehr.';
export const RETRY_LABEL = 'Erneut versuchen';
export const MORE_LABEL = 'Mehr laden';
export const UNKNOWN_PERSON = 'Gelöschte Person';

export const fullNameOf = (person: ClothingPerson | null): string =>
  person === null ? UNKNOWN_PERSON : `${person.firstName} ${person.lastName}`;

export const euroOf = (cents: number): string => formatEuroCents(cents);

const DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Berlin',
});
const SHORT_DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});
const MOMENT_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const shortDayOf = (instant: string): string => SHORT_DAY_FORMAT.format(new Date(instant));
export const momentOf = (instant: string): string => MOMENT_FORMAT.format(new Date(instant));
export const sinceDayOf = (sinceOn: string): string =>
  DAY_FORMAT.format(new Date(`${sinceOn}T12:00:00Z`));

export const variantLineOf = (colourName: string, size: string): string =>
  `${colourName} · ${size}`;

export const ORDER_FILTER_LABEL = 'Bestellungen zeigen';
export const ORDER_FILTER_LABELS: Record<ClothingOrderFilter, string> = {
  open: 'Offen',
  waiting: 'Wartet',
  ready: 'Abholbereit',
  handedOut: 'Ausgegeben',
  cancelled: 'Storniert',
};
export const NO_ORDERS: Record<ClothingOrderFilter, string> = {
  open: 'Keine offenen Bestellungen.',
  waiting: 'Nichts wartet auf Ware.',
  ready: 'Nichts liegt zur Abholung bereit.',
  handedOut: 'Noch nichts ausgegeben.',
  cancelled: 'Nichts storniert.',
};

export const HAND_OUT_ACTION = 'Ausgeben';
export const orderHeadingOf = (clothingOrderId: number): string => `#${clothingOrderId}`;
export const placedLineOf = (
  placedAt: string,
  person: ClothingPerson | null,
  placedBy: ClothingPerson | null,
): string =>
  placedBy === null || placedBy.personId === person?.personId
    ? `Bestellt ${shortDayOf(placedAt)}`
    : `Ausgabe ${placedBy.firstName} · ${shortDayOf(placedAt)}`;
export const readyCountOf = (count: number): string =>
  count === 1 ? '1 abholbereit' : `${count} abholbereit`;
export const piecesOf = (count: number): string => (count === 1 ? '1 Stück' : `${count} Stück`);
export const owedOf = (cents: number): string => `offen ${euroOf(cents)}`;
export const handOutTickedOf = (count: number): string =>
  count === 0 ? HAND_OUT_ACTION : `${count} ausgeben`;
export const tickLabelOf = (articleName: string, colourName: string, size: string): string =>
  `Zum Ausgeben wählen: ${articleName} ${variantLineOf(colourName, size)}`;

export type LineWord = 'ready' | 'reserved' | 'waiting' | 'handedOut' | 'cancelled';

export const LINE_WORDS: Record<LineWord, string> = {
  ready: 'Abholbereit',
  reserved: 'Reserviert',
  waiting: 'Wartet',
  handedOut: 'Ausgegeben',
  cancelled: 'Storniert',
};
export const LOAN_PRICE = 'Leihgabe';

export const CASH_ACTION = 'Bar erhalten';
export const CASH_FIELD_LABEL = 'Betrag';
export const CASH_BOOK = 'Buchen';
export const CASH_CANCEL = 'Abbrechen';
export const CASH_INVALID = 'Betrag zwischen 0,01 € und dem offenen Betrag.';
export const PAID_LABEL = 'Bezahlt';
export const OWED_LABEL = 'Offen';
export const OVERPAID_LABEL = 'Zu viel bezahlt';
export const TOTAL_LABEL = 'Summe';
export const PAYMENTS_TITLE = 'Zahlungen';
export const paymentLineOf = (bookedAt: string, by: ClothingPerson | null): string =>
  by === null ? momentOf(bookedAt) : `${momentOf(bookedAt)} · ${by.firstName}`;
export const UNDONE_WORD = 'zurückgenommen';
export const UNDO_LABEL = 'Rückgängig';
export const UNDO_CONFIRM = {
  eyebrow: 'Zahlung',
  question: 'Zahlung zurücknehmen?',
  explanation: 'Der Betrag gilt danach wieder als offen.',
  confirmLabel: 'Zurücknehmen',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const CANCEL_LINE_LABEL = 'Stornieren';
export const CANCEL_CONFIRM = {
  eyebrow: 'Bestellung',
  question: 'Stück stornieren?',
  explanation: 'Das Stück wird aus der Bestellung genommen, reservierte Ware wird wieder frei.',
  confirmLabel: 'Stornieren',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};

export const ORDER_PANE_TITLE = 'Bestellung';
export const OPEN_ORDER_LABEL = 'Bestellung öffnen';
export const STATUS_WORDS = {
  ordered: 'Bestellt',
  ready: 'Abholbereit',
  partlyReady: 'Teilweise abholbereit',
  partlyPickedUp: 'Teilweise abgeholt',
  pickedUp: 'Abgeholt',
  cancelled: 'Storniert',
} as const;

export const HAND_OUT_TITLE = 'Ausgeben';
export const HAND_OUT_CASH_INVALID = 'Betrag zwischen 0 € und der Summe.';
export const articleOptionLabelOf = (name: string, archived: boolean): string =>
  archived ? `${name} · archiviert` : name;
export const variantChipLabelOf = (colourName: string, size: string, active: boolean): string =>
  active ? variantLineOf(colourName, size) : `${variantLineOf(colourName, size)} · ${INACTIVE_TAG}`;
export const PERSON_LABEL = 'Person';
export const PIECES_TITLE = 'Stücke';
export const ARTICLE_PICK_LABEL = 'Artikel';
export const VARIANT_PICK_LABEL = 'Farbe und Größe';
export const REMOVE_PIECE_LABEL = 'Entfernen';
export const NO_PIECES = 'Noch keine Stücke.';
export const freeOf = (free: number): string => (free > 0 ? `${free} frei` : 'nichts frei');
export const CASH_TAKEN_LABEL = 'Bar erhalten';
export const handOutSubmitOf = (count: number): string => {
  if (count === 0) {
    return HAND_OUT_ACTION;
  }

  return count === 1 ? '1 Stück ausgeben' : `${count} Stück ausgeben`;
};

export const ARTICLES_NEW = 'Neuer Artikel';
export const ARCHIVED_TITLE = 'Archiviert';
export const NO_ARTICLES = 'Noch keine Artikel.';
export const AUDIENCE_GONE = 'Gruppen archiviert';
export const KIND_LABELS: Record<ClothingArticleKind, string> = {
  sale: 'Kaufen',
  loan: 'Leihgabe',
};
export const AUDIENCE_LABELS: Record<ClothingAudience, string> = {
  allMembers: 'Alle Mitglieder',
  groups: 'Nur Gruppen',
};
export const variantsCountOf = (active: number, total: number): string =>
  active === total ? `${total} Varianten` : `${active} von ${total} Varianten aktiv`;
export const RESTORE_LABEL = 'Wiederherstellen';
export const STOCK_LABEL = 'Bestand';
export const ARCHIVE_LABEL = 'Archivieren';
export const ARCHIVE_CONFIRM = {
  eyebrow: 'Artikel',
  question: 'Artikel archivieren?',
  explanation: 'Er verschwindet aus dem Shop. Bestand und Bestellungen bleiben erhalten.',
  confirmLabel: 'Archivieren',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const ARCHIVED_FACT = 'Archiviert – nur lesbar';

export const ARTICLE_PANE_TITLE = 'Artikel';
export const NEW_ARTICLE_TITLE = 'Neuer Artikel';
export const BASICS_TITLE = 'Grunddaten';
export const NAME_LABEL = 'Name';
export const KIND_LABEL = 'Art';
export const CATEGORY_LABEL = 'Kategorie';
export const SILHOUETTE_LABEL = 'Form';
export const PRICE_LABEL = 'Preis';
export const PRICE_INVALID = `Preis zwischen 0 € und ${euroOf(ARTICLE_PRICE_MAX_CENTS)}.`;
export const NAME_INVALID = `Name mit 1 bis ${ARTICLE_NAME_MAX} Zeichen.`;
export const GROUPS_INVALID = 'Mindestens eine Gruppe wählen.';
export const PERSONALISABLE_LABEL = 'Personalisierbar';
export const LOAN_NOT_PERSONALISABLE = 'Leihgaben werden nicht personalisiert.';
export const AUDIENCE_LABEL = 'Sichtbar für';
export const GROUPS_LABEL = 'Gruppen';
export const SAVE_LABEL = 'Speichern';
export const CREATE_LABEL = 'Anlegen';
export const KIND_LOCKED = 'Die Art steht fest, sobald es Bestellungen gibt.';

export const SILHOUETTE_LABELS: Record<ClothingSilhouette, string> = {
  hoodie: 'Hoodie',
  tShirt: 'T-Shirt',
  polo: 'Polo',
  softshell: 'Softshell',
  jacket: 'Jacke',
  uniformJacket: 'Uniformjacke',
  trousers: 'Hose',
  beanie: 'Mütze',
  cap: 'Cap',
  hat: 'Hut',
  scarf: 'Schal',
};

export const PHOTOS_TITLE = 'Fotos';

export const VARIANTS_TITLE = 'Varianten';
export const COLOURS_LABEL = 'Farben';
export const SIZES_LABEL = 'Größen';
export const NEW_COLOUR_LABEL = 'Neue Farbe';
export const COLOUR_NAME_LABEL = 'Farbname';
export const NEW_SIZE_LABEL = 'Neue Größe';
export const ADD_LABEL = 'Hinzufügen';
export const SURCHARGE_LABEL = 'Aufpreis';
export const removeColourLabelOf = (name: string): string => `${name} entfernen`;
export const removeSizeLabelOf = (size: string): string => `${size} entfernen`;
export const CELL_STATE_LABELS = {
  absent: 'nicht angeboten',
  active: 'aktiv',
  inactive: 'abgeschaltet',
} as const;
export const cellLabelOf = (colour: string, size: string, state: string): string =>
  `${colour} ${size}: ${state}`;
export const SAVE_VARIANTS_LABEL = 'Varianten speichern';
export const NO_VARIANTS = 'Farbe und Größe hinzufügen.';

export const NEUTRAL_COLOUR_HEX = '#9AA0A8';
export const COLOUR_PRESETS: readonly { name: string; hex: string }[] = [
  { name: 'Schwarz', hex: '#1E2024' },
  { name: 'Weiß', hex: '#FFFFFF' },
  { name: 'Rot', hex: '#E11D2A' },
  { name: 'Grau', hex: NEUTRAL_COLOUR_HEX },
  { name: 'Marine', hex: '#1F2A44' },
  { name: 'Gold', hex: '#C9A227' },
  { name: 'Grün', hex: '#2E7D4F' },
  { name: 'Blau', hex: '#2F6FD0' },
];

export const STOCK_PANE_TITLE = 'Bestand';
export const STOCK_COLUMNS = {
  onHand: 'Lager',
  reserved: 'reserv.',
  free: 'frei',
  waiting: 'wartet',
} as const;
export const STOCK_ACTION_LABEL = 'Buchung';
export const STOCK_ACTION_LABELS: Record<ClothingStockAction, string> = {
  receipt: 'Wareneingang',
  count: 'Bestand zählen',
  writeOff: 'Ausmustern',
};
export const STOCK_FIELD_LABELS: Record<ClothingStockAction, string> = {
  receipt: 'Angekommen',
  count: 'Gezählt',
  writeOff: 'Ausgemustert',
};
export const STEP_LABELS = { less: 'Weniger', more: 'Mehr' };
export const STOCK_NOTICES: Record<ClothingStockAction, string> = {
  receipt: 'Wareneingang gebucht',
  count: 'Bestand gezählt',
  writeOff: 'Ausgemustert',
};
export const countDiffOf = (counted: number, onHand: number): string => {
  const diff = counted - onHand;
  if (diff === 0) {
    return 'stimmt mit dem Lager überein';
  }

  return diff > 0 ? `+${diff} gegenüber Lager` : `${diff} gegenüber Lager`;
};
export const NO_STOCK_VARIANTS = 'Dieser Artikel hat noch keine Varianten.';
export const INACTIVE_TAG = 'aus';

export const LOANS_GROUP_LABEL = 'Gruppe';
export const ALL_GROUPS = 'Alle Gruppen';
export const ALL_LOANS = 'Alle';
export const LOAN_FLAG_LABEL = 'Leihgaben zeigen';
export const TAKE_BACK_FILTER = 'Zurückholen';
export const TAKE_BACK_TAG = 'zurückholen';
export const NOT_ACTIVE_TAG = 'nicht aktiv';
export const RECORD_LOAN = 'Leihgabe eintragen';
export const NO_LOANS = 'Keine offenen Leihgaben.';
export const sinceOf = (sinceOn: string): string => `seit ${sinceDayOf(sinceOn)}`;
export const RETURN_LABEL = 'Zurückgenommen';
export const RETIRE_LABEL = 'Ausgemustert';
export const LOAN_END_CONFIRMS: Record<
  ClothingLoanEnding,
  {
    eyebrow: string;
    question: string;
    explanation: string;
    confirmLabel: string;
    cancelLabel: string;
    closeLabel: string;
  }
> = {
  return: {
    eyebrow: 'Leihgabe',
    question: 'Zurückgenommen?',
    explanation: 'Das Stück geht zurück ins Lager.',
    confirmLabel: 'Zurückgenommen',
    cancelLabel: 'Abbrechen',
    closeLabel: CLOSE_LABEL,
  },
  retire: {
    eyebrow: 'Leihgabe',
    question: 'Ausmustern?',
    explanation: 'Die Leihgabe endet, das Stück kommt nicht zurück ins Lager.',
    confirmLabel: 'Ausmustern',
    cancelLabel: 'Abbrechen',
    closeLabel: CLOSE_LABEL,
  },
};
export const LOAN_PANE_TITLE = 'Leihgabe eintragen';
export const LOAN_ARTICLE_LABEL = 'Leihgabe';
export const SINCE_LABEL = 'Seit';
export const RECORD_LABEL = 'Eintragen';
export const NO_LOAN_ARTICLES = 'Es gibt noch keine Leihgaben-Artikel.';

export const HANDED_OUT_NOTICE = 'Ausgegeben';
export const paymentNoticeOf = (cents: number): string => `${euroOf(cents)} gebucht`;
export const PAYMENT_UNDONE_NOTICE = 'Zahlung zurückgenommen';
export const CANCELLED_NOTICE = 'Storniert';
export const SAVED_NOTICE = 'Gespeichert';
export const VARIANTS_SAVED_NOTICE = 'Varianten gespeichert';
export const ARCHIVED_NOTICE = 'Archiviert';
export const RESTORED_NOTICE = 'Wiederhergestellt';
export const LOAN_RECORDED_NOTICE = 'Leihgabe eingetragen';
export const LOAN_ENDED_NOTICES: Record<ClothingLoanEnding, string> = {
  return: 'Zurückgenommen',
  retire: 'Ausgemustert',
};
